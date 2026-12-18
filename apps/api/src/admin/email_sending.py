"""Turn a composed email into a send, and deliver it in small resumable batches."""

from html import escape
from typing import Any, Mapping, Optional, Sequence

from admin import email_rendering, email_signature, recipient_resolver
from models.email_compose import AddressItem, Person, RecipientSpec
from models.email_library import EmailContent
from services import mongodb_handler, ses_handler
from services.mongodb_handler import Collection
from utils.email_handler import recover_email_from_uid

# Emails per batch request, small enough to finish well inside a request timeout.
BATCH_SIZE = 25

# The old Email Sender buttons marked who they reached on each user record.
# Sending these templates skips the people those buttons already emailed.
_DECISION_IDS = {
    f"starter-{kind}-{role}": "decision_email_sent_at"
    for kind in ("acceptance", "waitlist", "rejection")
    for role in ("hackers", "mentors", "volunteers")
}
LEGACY_MARKERS: dict[str, str] = {
    **_DECISION_IDS,
    "starter-rsvp-reminder": "rsvp_reminder_email_sent_at",
    "starter-logistics-hackers": "logistics_email_sent_at",
    "starter-logistics-mentors": "logistics_email_sent_at",
    "starter-logistics-volunteers": "logistics_email_sent_at",
    "starter-logistics-waitlist": "waitlist_logistics_email_sent_at",
}
# The old apply reminder kept its list of user ids in the emails collection.
APPLY_REMINDER_ID = "starter-apply-reminder"


def subject_text(subject_html: str) -> str:
    """A subject as one line, with field chips shown as {Field name}."""
    return email_rendering.render_subject(subject_html, None)


def is_blank(html: str) -> bool:
    return not email_rendering.render_text(html, None).strip()


def body_with_signature(content: EmailContent) -> str:
    body_html = email_rendering.sanitize_html(content.body_html)
    if content.include_signature:
        body_html += email_signature.signature_html()
    return body_html


def to_summary(spec: RecipientSpec) -> str:
    """Who the To field named, as a director would read it."""
    parts = []
    for item in spec.to:
        if isinstance(item, AddressItem):
            parts.append(str(item.email))
        else:
            parts.append(recipient_resolver.group_label(item))
    return ", ".join(parts)


async def already_received(
    template_id: Optional[str], people: Sequence[Person]
) -> set[str]:
    """Emails (lowercase) of the people who already got this template."""
    if not template_id or not people:
        return set()

    received: set[str] = set()
    sends = await mongodb_handler.retrieve(
        Collection.EMAIL_SENDS, {"template_id": template_id}, ["delivered"]
    )
    for send in sends:
        received.update(_strings(send.get("delivered")))

    uids = [person.uid for person in people if person.uid]
    marker = LEGACY_MARKERS.get(template_id)
    if marker and uids:
        records = await mongodb_handler.retrieve(
            Collection.USERS,
            {"_id": {"$in": uids}, marker: {"$exists": True}},
            ["_id"],
        )
        received.update(recover_email_from_uid(str(r["_id"])) for r in records)
    if template_id == APPLY_REMINDER_ID:
        record = await mongodb_handler.retrieve_one(
            Collection.EMAILS, {"_id": "apply_reminder"}, ["recipients"]
        )
        if record:
            reached = set(_strings(record.get("recipients")))
            received.update(person.email for person in people if person.uid in reached)

    return {email.lower() for email in received}


def _strings(value: object) -> list[str]:
    return [str(item) for item in value] if isinstance(value, list) else []


def personal_envelope(send: Mapping[str, Any], person: Person) -> ses_handler.Envelope:
    values = email_rendering.person_values(person)
    message = ses_handler.composed_message(
        sender=send["sender"],
        to=[person.email],
        cc=send["cc"],
        subject=email_rendering.render_subject(send["subject_html"], values),
        text=email_rendering.render_text(send["body_html"], values),
        html=email_rendering.render_html(send["body_html"], values),
    )
    return message, [person.email]


def copy_envelope(send: Mapping[str, Any]) -> ses_handler.Envelope:
    """One copy for everyone on CC and BCC, saying who the email went to."""
    banner = f"Copy of an email sent to {send['total']} people: {send['to_summary']}"
    message = ses_handler.composed_message(
        sender=send["sender"],
        to=send["cc"],
        cc=[],
        subject=subject_text(send["subject_html"]),
        text=f"[{banner}]\n\n" + email_rendering.render_text(send["body_html"], None),
        html=(
            f'<p style="color:#555"><em>{escape(banner)}</em></p>'
            + email_rendering.render_html(send["body_html"], None)
        ),
    )
    return message, [*send["cc"], *send["bcc"]]
