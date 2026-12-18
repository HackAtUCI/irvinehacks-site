from typing import Optional

from admin import email_rendering, recipient_resolver
from models.email_compose import Person, RecipientSpec
from models.email_library import EmailContent
from services import mongodb_handler
from services.mongodb_handler import Collection
from utils.email_handler import recover_email_from_uid

# Release decisions sends these, so they can be replaced but never deleted.
DECISION_TEMPLATE_IDS = frozenset(
    f"starter-{decision}-{role}"
    for decision in ("acceptance", "waitlist", "rejection")
    for role in ("hackers", "mentors", "volunteers")
)


def clean_content(content: EmailContent) -> dict[str, object]:
    """The content fields of an email, sanitized and ready to store."""
    return {
        "subject_html": email_rendering.sanitize_html(content.subject_html),
        "body_html": email_rendering.sanitize_html(content.body_html),
        "recipients": content.recipients.model_dump(mode="json"),
        "include_signature": content.include_signature,
    }


def is_blank(content: EmailContent) -> bool:
    """Whether the subject and body would both be empty text."""
    return not (
        email_rendering.render_text(content.subject_html, None).strip()
        or email_rendering.render_text(content.body_html, None).strip()
    )


async def count_people(
    spec: RecipientSpec, cache: Optional[dict[str, list[Person]]] = None
) -> int:
    """How many people an email would go to, sharing group lookups via `cache`."""
    resolved = await recipient_resolver.resolve_recipients(spec, cache)
    return len(resolved.personalized)


async def director_names(uids: set[str]) -> dict[str, str]:
    """What to call each director: their first name, else their email."""
    if not uids:
        return {}
    records = await mongodb_handler.retrieve(
        Collection.USERS, {"_id": {"$in": sorted(uids)}}, ["_id", "first_name"]
    )
    first_names = {str(r["_id"]): r.get("first_name") for r in records}
    return {
        uid: str(first_names.get(uid) or recover_email_from_uid(uid)) for uid in uids
    }
