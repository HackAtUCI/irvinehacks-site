import asyncio
import os

from collections import Counter
from datetime import datetime
from logging import getLogger
from typing import Annotated, Any, Literal, Mapping, Optional, Sequence

from fastapi import APIRouter, Body, Depends, HTTPException, status
from pydantic import (
    AliasChoices,
    BaseModel,
    EmailStr,
    Field,
    TypeAdapter,
    ValidationError,
)
from pymongo import UpdateOne

from admin import applicant_review_processor
from admin.applicant_review_processor import (
    include_hacker_app_fields_with_global_and_breakdown,
)
from auth.authorization import require_role
from auth.user_identity import User, uci_email, utc_now
from models.ApplicationData import Decision
from models.user_record import Role, Status
from services import mongodb_handler, ses_handler
from services.mongodb_handler import BaseRecord, Collection
from routers.admin import (
    DECISION_COUNTS_SETTINGS_ID,
    REVIEW_ASSIGNMENT_SETTINGS_ID,
    ReviewAssignmentSettings,
    retrieve_thresholds,
)
from utils import email_handler
from utils.email_handler import recover_email_from_uid
from utils.batched import batched
from utils.hackathon_context import HackathonName, hackathon_name_ctx

log = getLogger(__name__)

router = APIRouter()

require_director = require_role({Role.DIRECTOR})


SES_ROLE_NAMES: dict[Role, ses_handler.RoleName] = {
    Role.HACKER: "Hacker",
    Role.MENTOR: "Mentor",
    Role.VOLUNTEER: "Volunteer",
}
APPLY_REMINDER_BATCH_SIZE = 25
DECISION_EMAIL_BATCH_SIZE = int(os.getenv("DECISION_EMAIL_BATCH_SIZE", "25"))
RSVP_REMINDER_EMAIL_BATCH_SIZE = int(os.getenv("RSVP_REMINDER_EMAIL_BATCH_SIZE", "25"))
LOGISTICS_EMAIL_BATCH_SIZE = int(os.getenv("LOGISTICS_EMAIL_BATCH_SIZE", "25"))
RELEASE_DECISIONS = (Decision.ACCEPTED, Decision.WAITLISTED, Decision.REJECTED)
RELEASE_STATUSES = tuple(Status(decision.value) for decision in RELEASE_DECISIONS)


class ApplyReminderSenders(BaseModel):
    _id: str
    senders: list[tuple[datetime, str, int]]


class ApplyReminderRecipients(BaseModel):
    _id: str
    recipients: list[str]


class DecisionCountsResponse(BaseModel):
    accepted: int
    waitlisted: int
    rejected: int


class ReleaseDecisionResponse(BaseModel):
    processed: int
    remaining: int
    complete: bool


class OrganizerSummary(BaseRecord):
    first_name: str
    last_name: str
    roles: list[Role]
    committees: list[str] = Field(
        validation_alias=AliasChoices("committees", "committee")
    )


class RawOrganizerData(BaseModel):
    email: str
    first_name: str
    last_name: str
    roles: list[Role]


class ReviewAssignmentSettingsRequest(BaseModel):
    minimum_reviews_per_organizer: Optional[int] = Field(default=None, ge=0)


def uci_scoped_uid(email: EmailStr) -> str:
    """Provide a scoped unique identifier based on the UCI email"""
    local, domain = email.split("@")
    reversed_domains = ".".join(reversed(domain.split(".")))
    cleaned_local = local.replace(".", "..")
    return f"{reversed_domains}.{cleaned_local}"


def roles_includes_organizer(roles: list[Role]) -> bool:
    return Role.ORGANIZER in roles


def roles_includes_applicant(roles: list[Role]) -> bool:
    return Role.APPLICANT in roles


async def _update_user_in_all_hackathon_databases(
    query: Mapping[str, object],
    data: Mapping[str, object],
    *,
    upsert: bool = False,
) -> None:
    for hackathon_name in (HackathonName.IRVINEHACKS, HackathonName.ZOTHACKS):
        token = hackathon_name_ctx.set(hackathon_name)
        try:
            await mongodb_handler.update_one(
                Collection.USERS,
                query,
                data,
                upsert=upsert,
            )
        finally:
            hackathon_name_ctx.reset(token)


async def _get_apply_reminder_email_recipients() -> Optional[dict[str, Any]]:
    try:
        apply_reminder_recipients = await mongodb_handler.retrieve_one(
            Collection.EMAILS, {"_id": "apply_reminder"}, ["recipients"]
        )
    except RuntimeError:
        log.error("Could not get apply reminder email recipients")
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)

    return apply_reminder_recipients


@router.get("/organizers")
async def organizers(
    user: Annotated[User, Depends(require_director)],
) -> list[OrganizerSummary]:
    """Get records of all organizers"""
    log.info("%s requested organizer", user)

    records: list[dict[str, object]] = await mongodb_handler.retrieve(
        Collection.USERS, {"roles": Role.ORGANIZER}
    )

    try:
        return TypeAdapter(list[OrganizerSummary]).validate_python(records)
    except ValidationError:
        raise RuntimeError("Could not parse applicant data.")


@router.post("/organizers", status_code=status.HTTP_201_CREATED)
async def add_organizer(
    user: Annotated[User, Depends(require_director)],
    email: EmailStr = Body(),
    first_name: str = Body(),
    last_name: str = Body(),
    roles: list[Role] = Body(),
    committees: list[str] = Body(),
) -> None:
    """Adds an organizer record"""
    log.info("%s adding organizer", user)

    if not uci_email(email):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, "User doesn't have a UCI email."
        )

    if not roles_includes_organizer(roles):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, "User doesn't have organizer role."
        )

    if roles_includes_applicant(roles):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, "User has submitted an application."
        )

    uid = uci_scoped_uid(email)
    await _update_user_in_all_hackathon_databases(
        {"_id": uid},
        {
            "_id": uid,
            "first_name": first_name,
            "last_name": last_name,
            "roles": roles,
            "committees": committees,
        },
        upsert=True,
    )


@router.post("/update-organizers")
async def update_organizer(
    user: Annotated[User, Depends(require_director)],
    uid: str = Body(..., embed=True),
    first_name: str = Body(),
    last_name: str = Body(),
    roles: list[Role] = Body(),
    committees: list[str] = Body(),
) -> None:
    """Updates organizer information for the current hackathon."""
    log.info("%s updating %s's organizer info", user, uid)

    await mongodb_handler.update_one(
        Collection.USERS,
        {"_id": uid},
        {
            "_id": uid,
            "first_name": first_name,
            "last_name": last_name,
            "roles": roles,
            "committees": committees,
        },
        upsert=True,
    )


@router.post("/delete-organizers")
async def delete_organizer(
    user: Annotated[User, Depends(require_director)], uid: str = Body(..., embed=True)
) -> None:
    """Delete organizer from the current hackathon."""
    log.info("%s clearing %s's roles", user, uid)

    await mongodb_handler.delete_one(
        Collection.USERS,
        {"_id": uid},
    )


@router.get("/apply-reminder", dependencies=[Depends(require_director)])
async def get_apply_reminder_senders() -> list[tuple[datetime, str, int]]:
    """Get data about every sender that sent out apply reminder emails"""
    records = await mongodb_handler.retrieve_one(
        Collection.EMAILS, {"_id": "apply_reminder"}, ["senders"]
    )

    if not records:
        log.error("Could not retrieve apply reminder email senders")
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)

    senders = ApplyReminderSenders.model_validate(records)

    try:
        return TypeAdapter(list[tuple[datetime, str, int]]).validate_python(
            senders.senders
        )
    except ValidationError:
        raise RuntimeError("Could not parse apply reminder email sender data")


@router.post("/apply-reminder")
async def apply_reminder(user: Annotated[User, Depends(require_director)]) -> None:
    """Send email to users who haven't submitted an app"""
    not_yet_applied: list[dict[str, Any]] = await mongodb_handler.retrieve(
        Collection.USERS,
        {"last_login": {"$exists": True}, "roles": {"$exists": False}},
        ["_id"],
    )

    apply_reminder_recipients: Optional[dict[str, Any]] = (
        await _get_apply_reminder_email_recipients()
    )

    if not apply_reminder_recipients:
        log.error("Could not retrieve apply reminder email recipients")
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)

    validated_recipients = ApplyReminderRecipients.model_validate(
        apply_reminder_recipients
    )

    recipients = set(validated_recipients.recipients)

    new_recipients = []
    for record in not_yet_applied:
        if record["_id"] not in recipients:
            new_recipients.append(record["_id"])

    batch_recipients = new_recipients[:APPLY_REMINDER_BATCH_SIZE]
    reminder_emails = [
        recover_email_from_uid(recipient) for recipient in batch_recipients
    ]

    log.info(
        f"{user} sending apply reminder emails to {len(batch_recipients)} "
        f"of {len(new_recipients)} users"
    )

    if len(batch_recipients) == 0:
        return

    await ses_handler.send_apply_reminder_emails(reminder_emails)

    try:
        await mongodb_handler.raw_update_one(
            Collection.EMAILS,
            {"_id": "apply_reminder"},
            {
                "$push": {
                    "senders": (utc_now(), user.uid, len(batch_recipients)),
                    "recipients": {"$each": batch_recipients},
                },
            },
            upsert=True,
        )
    except RuntimeError:
        log.error("Error when attempting to update list of senders and recipients")
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)


async def _rsvp_reminder(
    application_type: Literal[Role.HACKER, Role.MENTOR, Role.VOLUNTEER],
) -> ReleaseDecisionResponse:
    """Send email to applicants based on application_type who have a status of ACCEPTED
    or WAIVER_SIGNED reminding them to RSVP."""
    # TODO: Consider using Pydantic model validation instead of type annotations
    not_yet_rsvpd: list[dict[str, Any]] = await mongodb_handler.retrieve(
        Collection.USERS,
        {
            "roles": Role(application_type),
            "decision": Decision.ACCEPTED,
            "status": {"$in": [Status.ACCEPTED, Status.WAIVER_SIGNED]},
            "rsvp_reminder_email_sent_at": {"$exists": False},
        },
        ["_id", "first_name", "application_data.email"],
    )

    batch = not_yet_rsvpd[:RSVP_REMINDER_EMAIL_BATCH_SIZE]

    log.info(
        (
            f"Sending RSVP reminder emails to {len(batch)} "
            f"{application_type} applicants"
        )
    )

    for record in batch:
        await ses_handler.send_rsvp_reminder_emails(
            [_extract_personalizations(record)],
            SES_ROLE_NAMES[application_type],
        )
        await mongodb_handler.update_one(
            Collection.USERS,
            {"_id": record["_id"]},
            {
                "rsvp_reminder_email_sent_at": utc_now(),
                "rsvp_reminder_email_type": application_type.value,
            },
        )

    remaining = max(len(not_yet_rsvpd) - len(batch), 0)
    return ReleaseDecisionResponse(
        processed=len(batch),
        remaining=remaining,
        complete=remaining == 0,
    )


@router.post("/rsvp-reminder", dependencies=[Depends(require_director)])
async def rsvp_reminder() -> ReleaseDecisionResponse:
    """Send email to applicants who have a status of ACCEPTED or WAIVER_SIGNED
    reminding them to RSVP."""
    return await _rsvp_reminder(Role.HACKER)


async def _sync_hacker_decisions_with_thresholds(
    thresholds: dict[str, float],
) -> int:
    records = await mongodb_handler.retrieve(
        Collection.USERS,
        {
            "roles": Role.HACKER,
            "status": Status.REVIEWED,
            "decision_email_sent_at": {"$exists": False},
        },
        [
            "_id",
            "roles",
            "status",
            "auto_decision_reason",
            "application_data.reviews",
            "application_data.review_breakdown",
            "application_data.global_field_scores",
            "application_data.normalized_scores",
            "application_data.extra_points",
            "application_data.tech_inspiration_saq",
            "application_data.is_18_older",
            "application_data.education_level",
            "application_data.graduation_year",
        ],
    )

    operations = []
    for record in records:
        application_data = record.get("application_data", {})
        if (
            isinstance(application_data, Mapping)
            and "tech_inspiration_saq" in application_data
        ):
            include_decision = (
                applicant_review_processor
                ._include_decision_based_on_threshold_and_score_breakdown
            )
            include_decision(record, thresholds["accept"], thresholds["waitlist"])
        else:
            applicant_review_processor._include_decision_based_on_threshold(
                record, thresholds["accept"], thresholds["waitlist"]
            )

        decision = record.get("decision")
        if decision not in RELEASE_DECISIONS:
            continue

        operations.append(
            UpdateOne(
                {"_id": record["_id"]},
                {
                    "$set": {
                        "decision": decision,
                        "auto_decision_reason": record.get("auto_decision_reason"),
                    }
                },
            )
        )

    if not operations:
        return 0

    await mongodb_handler.bulk_update(Collection.USERS, operations)
    return len(operations)


@router.post("/set-thresholds")
async def set_hacker_score_thresholds(
    user: Annotated[User, Depends(require_director)],
    accept: Optional[float] = Body(default=None),
    waitlist: Optional[float] = Body(default=None),
) -> None:
    """
    Sets accepted and waitlisted normalized score thresholds.
    Any score under waitlisted is considered rejected.
    """

    existing_thresholds: Optional[dict[str, float]] = await retrieve_thresholds()
    thresholds = dict(existing_thresholds or {})

    if accept is not None:
        thresholds["accept"] = accept
    if waitlist is not None:
        thresholds["waitlist"] = waitlist

    if (
        "accept" not in thresholds
        or "waitlist" not in thresholds
        or (accept is not None and (accept < -10 or accept > 10))
        or (waitlist is not None and (waitlist < -10 or waitlist > 10))
        or (
            accept is not None
            and waitlist is not None
            and waitlist > accept
        )
        or thresholds["waitlist"] > thresholds["accept"]
    ):
        log.error("Invalid threshold score submitted.")
        raise HTTPException(status.HTTP_400_BAD_REQUEST)

    log.info("%s changed thresholds: Accept-%s | Waitlist-%s", user, accept, waitlist)

    update_query = {}
    if accept is not None:
        update_query["accept"] = accept
    if waitlist is not None:
        update_query["waitlist"] = waitlist

    try:
        await mongodb_handler.raw_update_one(
            Collection.SETTINGS,
            {"_id": "hacker_score_thresholds"},
            {"$set": update_query},
            upsert=True,
        )
        synced_count = await _sync_hacker_decisions_with_thresholds(thresholds)
        log.info("Synced %d hacker decisions from thresholds", synced_count)
    except RuntimeError:
        log.error(
            "%s could not change thresholds: Accept-%s | Waitlist-%s",
            user,
            accept,
            waitlist,
        )
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)


async def _assign_hacker_decisions(
    accept_count: int, waitlist_count: int
) -> DecisionCountsResponse:
    records = await mongodb_handler.retrieve(
        Collection.USERS,
        {
            "roles": Role.HACKER,
            "status": Status.REVIEWED,
            "decision_email_sent_at": {"$exists": False},
        },
        [
            "_id",
            "roles",
            "auto_decision_reason",
            "application_data.reviews",
            "application_data.global_field_scores",
            "application_data.normalized_scores",
            "application_data.extra_points",
            "application_data.is_18_older",
            "application_data.education_level",
            "application_data.graduation_year",
        ],
    )

    unranked = applicant_review_processor.assign_hacker_decisions_by_rank(
        records, accept_count, waitlist_count
    )

    operations = []
    counts: Counter[Decision] = Counter()
    for record in records:
        decision = record.get("decision")
        if decision not in RELEASE_DECISIONS:
            continue
        counts[decision] += 1
        operations.append(
            UpdateOne(
                {"_id": record["_id"]},
                {
                    "$set": {
                        "decision": decision,
                        "auto_decision_reason": record.get("auto_decision_reason"),
                    }
                },
            )
        )

    if operations:
        await mongodb_handler.bulk_update(Collection.USERS, operations)

    log.info(
        "Assigned decisions to %d hackers (%d without a normalized score skipped)",
        len(operations),
        unranked,
    )
    return DecisionCountsResponse(
        accepted=counts[Decision.ACCEPTED],
        waitlisted=counts[Decision.WAITLISTED],
        rejected=counts[Decision.REJECTED],
    )


@router.post("/set-decision-counts")
async def set_hacker_decision_counts(
    user: Annotated[User, Depends(require_director)],
    accept_count: int = Body(ge=0),
    waitlist_count: int = Body(ge=0),
) -> DecisionCountsResponse:
    """Accept the top `accept_count` hackers by normalized score, waitlist the
    next `waitlist_count`, and reject the rest."""
    log.info(
        "%s set decision counts: Accept-%d | Waitlist-%d",
        user,
        accept_count,
        waitlist_count,
    )

    try:
        result = await _assign_hacker_decisions(accept_count, waitlist_count)
        await mongodb_handler.raw_update_one(
            Collection.SETTINGS,
            {"_id": DECISION_COUNTS_SETTINGS_ID},
            {"$set": {"accept_count": accept_count, "waitlist_count": waitlist_count}},
            upsert=True,
        )
    except RuntimeError:
        log.error("%s could not set decision counts", user)
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)

    return result


@router.post("/avg-score-setting", dependencies=[Depends(require_director)])
async def toggle_avg_score_setting() -> dict[str, bool]:
    """Toggle whether to show avg score with only 1 reviewer."""
    record = await mongodb_handler.retrieve_one(
        Collection.SETTINGS,
        {"_id": "avg_score_setting"},
        ["show_with_one_reviewer"],
    )
    current = bool(record and record.get("show_with_one_reviewer", False))
    new_value = not current

    await mongodb_handler.raw_update_one(
        Collection.SETTINGS,
        {"_id": "avg_score_setting"},
        {"$set": {"show_with_one_reviewer": new_value}},
        upsert=True,
    )
    return {"show_with_one_reviewer": new_value}


@router.post(
    "/review-assignment-settings",
    dependencies=[Depends(require_director)],
)
async def set_review_assignment_settings(
    settings: ReviewAssignmentSettingsRequest,
) -> ReviewAssignmentSettings:
    """Set reviewer minimum review goal."""
    update_query = settings.model_dump()
    await mongodb_handler.raw_update_one(
        Collection.SETTINGS,
        {"_id": REVIEW_ASSIGNMENT_SETTINGS_ID},
        {"$set": update_query},
        upsert=True,
    )
    return ReviewAssignmentSettings(**update_query)


@router.post("/release/mentor-volunteer", dependencies=[Depends(require_director)])
async def release_mentor_volunteer_decisions() -> None:
    """Update applicant status based on decision and send decision emails."""
    await _release_non_hacker_decisions(Role.MENTOR)
    await _release_non_hacker_decisions(Role.VOLUNTEER)


@router.post("/release/mentors", dependencies=[Depends(require_director)])
async def release_mentor_decisions() -> None:
    """Update mentor applicant status based on decision and send decision emails."""
    await _release_non_hacker_decisions(Role.MENTOR)


@router.post("/release/volunteers", dependencies=[Depends(require_director)])
async def release_volunteer_decisions() -> None:
    """Update volunteer applicant status based on decision and send decision emails."""
    await _release_non_hacker_decisions(Role.VOLUNTEER)


async def _release_non_hacker_decisions(
    application_type: Literal[Role.MENTOR, Role.VOLUNTEER],
) -> None:
    records = await mongodb_handler.retrieve(
        Collection.USERS,
        {"status": Status.REVIEWED, "roles": {"$in": [application_type]}},
        ["_id", "application_data.reviews", "first_name", "auto_decision_reason"],
    )

    for record in records:
        applicant_review_processor.include_review_decision(record)

    await _process_records_in_batches(records, application_type)


@router.post("/release/hackers", dependencies=[Depends(require_director)])
async def release_hacker_decisions() -> ReleaseDecisionResponse:
    """Update hacker applicant status based on decision and send decision emails."""
    records = await mongodb_handler.retrieve(
        Collection.USERS,
        {
            "roles": {"$in": [Role.HACKER]},
            "status": {"$in": [Status.REVIEWED, *RELEASE_STATUSES]},
            "decision_email_sent_at": {"$exists": False},
        },
        [
            "_id",
            "application_data",
            "first_name",
            "decision",
            "status",
            "auto_decision_reason",
        ],
    )

    thresholds: Optional[dict[str, float]] = await retrieve_thresholds()

    if not thresholds:
        log.error("Could not retrieve thresholds")
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)

    for record in records:
        if record.get("decision") in RELEASE_DECISIONS:
            continue

        application_data = record.get("application_data", {})
        if (
            isinstance(application_data, Mapping)
            and "tech_inspiration_saq" in application_data
        ):
            include_hacker_app_fields_with_global_and_breakdown(
                record,
                thresholds["accept"],
                thresholds["waitlist"],
            )
        else:
            applicant_review_processor.include_hacker_app_fields(
                record, thresholds["accept"], thresholds["waitlist"]
            )

    return await _process_hacker_release_batch(records)


@router.post("/logistics/hackers", dependencies=[Depends(require_director)])
async def hacker_logistics_emails() -> ReleaseDecisionResponse:
    """Send logistics emails to hackers."""
    return await _logistics_emails(Role.HACKER)


@router.post("/logistics/mentors", dependencies=[Depends(require_director)])
async def mentor_logistics_emails() -> ReleaseDecisionResponse:
    """Send logistics email to mentors."""
    return await _logistics_emails(Role.MENTOR)


@router.post("/logistics/volunteers", dependencies=[Depends(require_director)])
async def volunteer_logistics_emails() -> ReleaseDecisionResponse:
    """Send logistics email to volunteers."""
    return await _logistics_emails(Role.VOLUNTEER)


@router.post("/logistics/waitlists", dependencies=[Depends(require_director)])
async def waitlist_logistics_emails() -> ReleaseDecisionResponse:
    """Send logistics emails to waitlisted hackers."""
    records: list[dict[str, Any]] = await mongodb_handler.retrieve(
        mongodb_handler.Collection.USERS,
        {
            "roles": Role.HACKER,
            "status": Status.WAITLISTED,
            "waitlist_logistics_email_sent_at": {"$exists": False},
        },
        ["_id", "first_name", "application_data.email"],
    )

    batch = records[:LOGISTICS_EMAIL_BATCH_SIZE]

    for record in batch:
        await ses_handler.send_logistics_emails(
            [_extract_personalizations(record)],
            "Hacker",
            waitlisted=True,
        )
        await mongodb_handler.update_one(
            Collection.USERS,
            {"_id": record["_id"]},
            {
                "waitlist_logistics_email_sent_at": utc_now(),
                "logistics_email_type": Role.HACKER.value,
            },
        )

    remaining = max(len(records) - len(batch), 0)
    return ReleaseDecisionResponse(
        processed=len(batch),
        remaining=remaining,
        complete=remaining == 0,
    )


async def _logistics_emails(
    application_type: Literal[Role.HACKER, Role.MENTOR, Role.VOLUNTEER],
) -> ReleaseDecisionResponse:
    records: list[dict[str, Any]] = await mongodb_handler.retrieve(
        Collection.USERS,
        {
            "roles": Role(application_type),
            "status": Status.ATTENDING,
            "logistics_email_sent_at": {"$exists": False},
        },
        ["_id", "first_name", "application_data.email"],
    )

    batch = records[:LOGISTICS_EMAIL_BATCH_SIZE]

    for record in batch:
        await ses_handler.send_logistics_emails(
            [_extract_personalizations(record)],
            SES_ROLE_NAMES[application_type],
        )
        await mongodb_handler.update_one(
            Collection.USERS,
            {"_id": record["_id"]},
            {
                "logistics_email_sent_at": utc_now(),
                "logistics_email_type": application_type.value,
            },
        )

    remaining = max(len(records) - len(batch), 0)
    return ReleaseDecisionResponse(
        processed=len(batch),
        remaining=remaining,
        complete=remaining == 0,
    )


@router.post("/waitlist-transfer", dependencies=[Depends(require_director)])
async def waitlist_transfer() -> None:
    """Transfer all accepted hackers that didn't RSVP in time to the waitlist"""
    records: list[dict[str, Any]] = await mongodb_handler.retrieve(
        Collection.USERS,
        {
            "roles": Role.HACKER,
            "status": {"$in": [Status.ACCEPTED, Status.WAIVER_SIGNED]},
        },
        ["_id", "first_name"],
    )

    log.info(f"Changing status of {len(records)} to {Status.WAITLISTED}")

    await asyncio.gather(
        *(
            _process_status(batch, Status.WAITLISTED)
            for batch in batched([str(record["_id"]) for record in records], 100)
        )
    )

    recipients = []
    for record in records:
        recipients.append((record["first_name"], recover_email_from_uid(record["_id"])))

    log.info(f"Sending waitlist transfer emails to {len(records)} hackers")

    if len(records) > 0:
        await ses_handler.send_waitlist_transfer_emails(recipients)


@router.post("/void-applicant/{uid}")
async def void_applicant(
    uid: str,
    user: Annotated[User, Depends(require_director)],
) -> None:
    """Void an applicant and remove them from the active pipeline."""
    record = await mongodb_handler.retrieve_one(
        Collection.USERS,
        {"_id": uid, "roles": Role.APPLICANT},
        ["status"],
    )
    if not record:
        raise HTTPException(status.HTTP_404_NOT_FOUND)

    if record["status"] == Status.VOIDED:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Applicant is already voided.")

    ok = await mongodb_handler.update_one(
        Collection.USERS,
        {"_id": uid},
        {"status": Status.VOIDED},
    )
    if not ok:
        raise RuntimeError(f"Error voiding applicant {uid}")

    log.info("%s voided applicant %s", user, uid)


async def _process_status(
    uids: Sequence[str], status: Status, *, no_modifications_ok: bool = False
) -> None:
    any_modified = await mongodb_handler.update(
        Collection.USERS, {"_id": {"$in": uids}}, {"status": status}
    )
    if not any_modified and not no_modifications_ok:
        raise RuntimeError(
            "Expected to modify at least one document, but none were modified."
        )


async def _process_hacker_release_batch(
    records: list[dict[str, object]],
) -> ReleaseDecisionResponse:
    releasable_records = [
        record for record in records if record.get("decision") in RELEASE_DECISIONS
    ]
    batch = releasable_records[:DECISION_EMAIL_BATCH_SIZE]
    if not batch:
        return ReleaseDecisionResponse(processed=0, remaining=0, complete=True)

    for record in batch:
        decision = record.get("decision")
        if not isinstance(decision, Decision) or decision not in RELEASE_DECISIONS:
            continue
        await _process_batch((record,), decision, Role.HACKER)

    remaining = max(len(releasable_records) - len(batch), 0)
    return ReleaseDecisionResponse(
        processed=len(batch),
        remaining=remaining,
        complete=remaining == 0,
    )


async def _process_records_in_batches(
    records: list[dict[str, object]],
    application_type: Literal[Role.HACKER, Role.MENTOR, Role.VOLUNTEER],
) -> None:
    for decision in (Decision.ACCEPTED, Decision.WAITLISTED, Decision.REJECTED):
        group = [record for record in records if record["decision"] == decision]
        if not group:
            continue
        await asyncio.gather(
            *(
                _process_batch(batch, decision, application_type)
                for batch in batched(group, 100)
            )
        )


async def _process_batch(
    batch: tuple[dict[str, Any], ...],
    decision: Decision,
    application_type: Literal[Role.HACKER, Role.MENTOR, Role.VOLUNTEER],
) -> None:
    uids: list[str] = [record["_id"] for record in batch]
    log.info(f"Setting {application_type}s {','.join(uids)} as {decision}")
    release_update = {
        "decision": decision,
        "status": Status(decision.value),
        "decision_email_release_started_at": utc_now(),
    }
    ok = await mongodb_handler.update(
        Collection.USERS, {"_id": {"$in": uids}}, release_update
    )
    if not ok:
        raise RuntimeError("gg wp")

    # Send emails
    log.info(
        f"Sending {application_type} {decision} emails for {len(batch)} applicants"
    )
    await email_handler.send_decision_email(
        map(_extract_personalizations, batch), decision, application_type
    )

    await mongodb_handler.update(
        Collection.USERS,
        {"_id": {"$in": uids}},
        {
            "decision_email_sent_at": utc_now(),
            "decision_email_type": application_type.value,
        },
    )


def _extract_personalizations(decision_data: dict[str, Any]) -> tuple[str, EmailStr]:
    name = decision_data["first_name"]
    application_data = decision_data.get("application_data")
    email = None
    if isinstance(application_data, Mapping):
        email = application_data.get("email")
    if not isinstance(email, str) or not email:
        email = recover_email_from_uid(decision_data["_id"])
    return name, email
