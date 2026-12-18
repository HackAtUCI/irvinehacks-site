"""Starter email templates for IrvineHacks.

Only the logistics emails come with a message. The rest have a subject and
recipients, and directors write the message. There is no sign-off (the
signature checkbox adds one). Details that were not decided yet are in
[SQUARE BRACKETS] for directors to fill in.
"""

from logging import getLogger
from typing import Optional

from pymongo.errors import DuplicateKeyError

from admin import email_rendering
from auth.user_identity import utc_now
from models.ApplicationData import Decision
from models.email_compose import NotAppliedGroup, RecipientSpec, RoleGroup
from models.email_library import NamedEmail
from models.user_record import Role, Status
from services import mongodb_handler
from services.mongodb_handler import Collection
from utils.hackathon_context import HackathonName, hackathon_name_ctx

log = getLogger(__name__)

SEEDED_MARKER_ID = "email_starter_templates"

CONTACT_EMAIL = "hack@uci.edu"

NAME = '<span data-field="first_name">First name</span>'
CONTACT_LINK = f'<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>'
PORTAL_LINE = (
    '<p>Portal: <a href="https://irvinehacks.com/portal">'
    "https://irvinehacks.com/portal</a></p>"
)

ROLES = (
    ("hackers", Role.HACKER),
    ("mentors", Role.MENTOR),
    ("volunteers", Role.VOLUNTEER),
)


def _group(
    role: Role,
    *,
    decisions: Optional[list[Decision]] = None,
    statuses: Optional[list[Status]] = None,
) -> RecipientSpec:
    return RecipientSpec(
        to=[
            RoleGroup(
                type="role",
                role=role,
                decisions=decisions or [],
                statuses=statuses or [],
            )
        ]
    )


# Logistics emails


def _logistics_other(intro: str) -> str:
    return f"""
<p>Hello {NAME}!</p>

<p>{intro}</p>

{PORTAL_LINE}

<p>If you have any questions, please email us at
{CONTACT_LINK}.</p>
"""


LOGISTICS_HACKERS = f"""
<p>Hello {NAME}!</p>

<p>Thank you for confirming your attendance to IrvineHacks 2027. Before the
event, it is crucial that you read through the following event logistics in its
entirety and complete the required tasks. We look forward to seeing you at
IrvineHacks!</p>

<p><strong>Pre-IrvineHacks Checklist</strong></p>
<ul>
  <li>Sign the <a href="https://irvinehacks.com/portal">liability
  waiver</a>!</li>
  <li>Join the Discord: [DISCORD LINK]</li>
  <li>Be sure to wear your badge for the entire duration of the event after
  checking in!</li>
  <li>Bring your laptop + charger, a refillable water bottle, and a positive
  attitude to the event!</li>
</ul>

<p><strong>Communication</strong></p>
<p>Communication during the event will primarily be done through Discord.</p>

<p><strong>General IrvineHacks Schedule</strong></p>
<p>IrvineHacks 2027 will take place in person from Friday, February 12 to
Sunday, February 14 at <strong>[VENUE]</strong>. If you cannot get inside the
building at any point, please let an organizer know via Discord.</p>

<p><strong><em>Friday (2/12):</em></strong><br>
[FRIDAY SCHEDULE]</p>

<p><strong><em>Saturday (2/13):</em></strong><br>
[SATURDAY SCHEDULE]</p>

<p><strong><em>Sunday (2/14):</em></strong><br>
[SUNDAY SCHEDULE]</p>

<p>The full event schedule will be posted on our website:
<a href="https://irvinehacks.com/schedule">https://irvinehacks.com/schedule</a>.
The latest check-in time is <strong>[LATEST CHECK-IN TIME]</strong>. If you plan
on arriving later than that, please email us at {CONTACT_LINK} and let us know
the reason, so we can save your spot.</p>

<p><strong>Health and Safety Protocols</strong></p>
<p>Please be mindful of your personal health and of those around you. If you
feel sick, please stay home. To help us ensure your safety at the venue, keep
your <strong>badge</strong> visible at all times.</p>

<p><strong>Questions/Comments</strong></p>
<p>If you have any questions that have not yet been answered or if you are
unable to attend the event anymore, please reach out to us at
{CONTACT_LINK}, and we will be glad to
assist you with your concerns.</p>
"""


def _starter(
    name: str, subject: str, recipients: RecipientSpec, body: str = ""
) -> NamedEmail:
    """Build a starter, cleaned the way it will be stored."""
    return NamedEmail(
        name=name,
        subject_html=email_rendering.sanitize_html(subject),
        body_html=email_rendering.sanitize_html(body),
        recipients=recipients,
        include_signature=True,
    )


def _build_starters() -> dict[str, NamedEmail]:
    starters: dict[str, NamedEmail] = {}
    kinds = (
        ("acceptance", "Acceptance", Decision.ACCEPTED),
        ("waitlist", "Waitlist", Decision.WAITLISTED),
        ("rejection", "Rejection", Decision.REJECTED),
    )
    for slug, title, decision in kinds:
        for plural, role in ROLES:
            subject = (
                "[IrvineHacks 2027] Hacker Application Decisions"
                if role == Role.HACKER
                else f"IrvineHacks 2027 {role.value} application update"
            )
            starters[f"starter-{slug}-{plural}"] = _starter(
                f"{title} — {plural.capitalize()}",
                subject,
                _group(role, decisions=[decision]),
            )

    starters["starter-rsvp-reminder"] = _starter(
        "RSVP reminder",
        "[IrvineHacks 2027] Hacker RSVP Deadline Reminder!",
        _group(
            Role.HACKER,
            decisions=[Decision.ACCEPTED],
            statuses=[Status.ACCEPTED, Status.WAIVER_SIGNED],
        ),
    )
    starters["starter-apply-reminder"] = _starter(
        "Apply reminder",
        "Finish your IrvineHacks 2027 application",
        RecipientSpec(to=[NotAppliedGroup(type="not_applied")]),
    )

    starters["starter-logistics-hackers"] = _starter(
        "Logistics — Hackers",
        "IMPORTANT: [IrvineHacks 2027] Logistics",
        _group(Role.HACKER, statuses=[Status.ATTENDING]),
        LOGISTICS_HACKERS,
    )
    for plural, role in ROLES[1:]:
        starters[f"starter-logistics-{plural}"] = _starter(
            f"Logistics — {plural.capitalize()}",
            f"IrvineHacks 2027 {role.value} logistics",
            _group(role, statuses=[Status.ATTENDING]),
            _logistics_other(
                f"We are sending logistics information for IrvineHacks 2027 "
                f"{role.value.lower()}s. "
                "Please review the portal and future emails for event details."
            ),
        )
    starters["starter-logistics-waitlist"] = _starter(
        "Logistics — Waitlisted hackers",
        "IrvineHacks 2027 waitlist logistics",
        _group(Role.HACKER, statuses=[Status.WAITLISTED]),
        _logistics_other(
            "We are sending logistics information for waitlisted IrvineHacks "
            "2027 hackers. Please keep an eye on your email and portal for "
            "updates."
        ),
    )

    starters["starter-moved-to-waitlist"] = _starter(
        "Moved to waitlist",
        "IrvineHacks 2027 waitlist update",
        _group(
            Role.HACKER, decisions=[Decision.ACCEPTED], statuses=[Status.WAITLISTED]
        ),
    )
    return starters


STARTERS: dict[str, NamedEmail] = _build_starters()


async def ensure_starters() -> None:
    """Add the starters the first time templates are listed for IrvineHacks.

    Once the marker is written they are never added again, so a starter that a
    director deleted or edited stays that way."""
    if hackathon_name_ctx.get() != HackathonName.IRVINEHACKS:
        return
    marker = await mongodb_handler.retrieve_one(
        Collection.SETTINGS, {"_id": SEEDED_MARKER_ID}, ["_id"]
    )
    if marker is not None:
        return

    now = utc_now()
    for template_id, starter in STARTERS.items():
        doc = {
            "name": starter.name,
            "subject_html": starter.subject_html,
            "body_html": starter.body_html,
            "recipients": starter.recipients.model_dump(mode="json"),
            "include_signature": starter.include_signature,
            "created_by": None,
            "created_at": now,
            "updated_by": None,
            "updated_at": now,
        }
        try:
            await mongodb_handler.raw_update_one(
                Collection.EMAIL_TEMPLATES,
                {"_id": template_id},
                {"$setOnInsert": doc},
                upsert=True,
            )
        except DuplicateKeyError:
            # A simultaneous first load inserted it
            pass

    # Written last, so an interrupted run finishes on the next list
    await mongodb_handler.update_one(
        Collection.SETTINGS, {"_id": SEEDED_MARKER_ID}, {"seeded_at": now}, upsert=True
    )
    log.info("Added %d starter email templates", len(STARTERS))
