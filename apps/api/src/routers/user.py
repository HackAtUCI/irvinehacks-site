import re
from datetime import datetime, timezone
from logging import getLogger
from typing import Annotated, Any, Literal, Optional, Union
from urllib.parse import urlencode

from fastapi import (
    APIRouter,
    Depends,
    Form,
    Header,
    HTTPException,
    Request,
    Response,
    status,
)
from fastapi.datastructures import URL, FormData
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, EmailStr, TypeAdapter, ValidationError

from admin import applicant_review_processor
from auth import user_identity
from auth.user_identity import User, require_user_identity, use_user_identity
from models.ApplicationData import (
    Decision,
    FIELDS_SUPPORTING_OTHER,
    ProcessedApplicationDataUnion,
    ProcessedZotHacksHackerApplicationData,
    RawHackerApplicationData,
    RawMentorApplicationData,
    RawVolunteerApplicationData,
    RawZotHacksHackerApplicationData,
    RawZotHacksMentorApplicationData,
    get_raw_hacker_discriminator_value,
    get_raw_mentor_discriminator_value,
)
from models.user_record import Applicant, BareApplicant, Role, Status
from services import docusign_handler, google_wallet_handler, mongodb_handler
from services.docusign_handler import WebhookPayload
from services.mongodb_handler import Collection
from utils import email_handler, resume_handler
from utils.hackathon_context import HackathonName, hackathon_name_ctx

log = getLogger(__name__)

router = APIRouter()

DEADLINE = datetime(2027, 2, 1, 8, 0, tzinfo=timezone.utc)
WAITLIST_OPEN_TIME = datetime(2027, 2, 5, 20, 0, tzinfo=timezone.utc)
WAITLIST_SETTINGS_ID = "waitlist_claims"


HACKATHON_EXPERIENCE_SCORE_MAP = {
    "first_time": 5,
    "some_experience": 0,
    "veteran": -1000,
}


class IdentityResponse(BaseModel):
    uid: Union[str, None] = None
    status: Union[str, None] = None
    decision: Union[str, None] = None
    roles: list[Role] = []


class CharacterIndexes(BaseModel):
    character_head_index: Optional[int] = None
    character_body_index: Optional[int] = None
    character_feet_index: Optional[int] = None
    character_companion_index: Optional[int] = None
    slurpee_cup_size: Optional[str] = None
    slurpee_flavor: Optional[str] = None
    slurpee_toppings: Optional[list[str]] = None
    slurpee_straws: Optional[int] = None
    slurpee_name: Optional[str] = None


class WaitlistStatus(BaseModel):
    is_started: bool
    is_open: bool
    capacity: Union[int, None] = None
    claimed_count: int = 0
    remaining_spots: Union[int, None] = None


class WaitlistClaimResponse(BaseModel):
    status: Status


class ApplicationData(BaseModel):
    application_data: Union[CharacterIndexes, None] = None


class WalletPassResponse(BaseModel):
    save_url: str


def _is_past_deadline(now: datetime) -> bool:
    return now > DEADLINE


async def _get_waitlist_status() -> WaitlistStatus:
    now = datetime.now(timezone.utc)
    is_started = now >= WAITLIST_OPEN_TIME
    settings = await mongodb_handler.retrieve_one(
        Collection.SETTINGS,
        {"_id": WAITLIST_SETTINGS_ID},
        ["capacity", "claimed_count"],
    )

    capacity = None
    claimed_count = 0
    if settings is not None:
        raw_capacity = settings.get("capacity")
        raw_claimed_count = settings.get("claimed_count")
        if isinstance(raw_capacity, int) and not isinstance(raw_capacity, bool):
            capacity = raw_capacity
        if isinstance(raw_claimed_count, int) and not isinstance(
            raw_claimed_count, bool
        ):
            claimed_count = max(raw_claimed_count, 0)

    remaining_spots = None
    is_open = False
    if capacity is not None and capacity > 0:
        remaining_spots = max(capacity - claimed_count, 0)
        is_open = is_started and remaining_spots > 0

    return WaitlistStatus(
        is_started=is_started,
        is_open=is_open,
        capacity=capacity,
        claimed_count=claimed_count,
        remaining_spots=remaining_spots,
    )


async def _reserve_waitlist_spot() -> bool:
    return await mongodb_handler.raw_update_one(
        Collection.SETTINGS,
        {
            "_id": WAITLIST_SETTINGS_ID,
            "capacity": {"$gt": 0},
            "$expr": {
                "$lt": [
                    {"$ifNull": ["$claimed_count", 0]},
                    "$capacity",
                ]
            },
        },
        {"$inc": {"claimed_count": 1}},
    )


async def _release_waitlist_spot() -> None:
    await mongodb_handler.raw_update_one(
        Collection.SETTINGS,
        {"_id": WAITLIST_SETTINGS_ID, "claimed_count": {"$gt": 0}},
        {"$inc": {"claimed_count": -1}},
    )


@router.get("/waitlist-open")
async def waitlist_open() -> WaitlistStatus:
    return await _get_waitlist_status()


@router.post("/waitlist/claim")
async def claim_waitlist_spot(
    user: Annotated[User, Depends(require_user_identity)],
) -> WaitlistClaimResponse:
    """Deprecated compatibility endpoint.

    Waitlisted hackers no longer reserve a spot before signing the waiver.
    Capacity is atomically reserved during RSVP instead.
    """
    waitlist_status = await _get_waitlist_status()
    if not waitlist_status.is_started:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Waitlist has not opened yet.")
    if not waitlist_status.is_open:
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "There are no waitlist spots available.",
        )

    user_record = await mongodb_handler.retrieve_one(
        Collection.USERS,
        {
            "_id": user.uid,
            "roles": {"$all": [Role.APPLICANT, Role.HACKER]},
        },
        ["status"],
    )
    if not user_record or user_record.get("status") != Status.WAITLISTED:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            "Only waitlisted hackers can continue to the waiver.",
        )

    log.info("%s continued to waiver from the waitlist.", user.uid)
    return WaitlistClaimResponse(status=Status.WAITLISTED)


@router.post("/login")
async def login(
    email: EmailStr = Form(), return_to: str = "/portal"
) -> RedirectResponse:
    log.info("%s requested to log in", email)
    query = urlencode({"return_to": return_to})

    if user_identity.uci_email(email) and user_identity.UCI_SSO_ENABLED:
        # redirect user for UCI SSO, changing to GET method
        return RedirectResponse(
            URL(path="/api/saml/login", query=query), status.HTTP_303_SEE_OTHER
        )

    # Forward POST request to guest login
    return RedirectResponse(
        URL(path="/api/guest/login", query=query), status.HTTP_307_TEMPORARY_REDIRECT
    )


@router.get("/logout")
async def logout() -> RedirectResponse:
    """Clear user identity cookie."""
    response = RedirectResponse("/", status.HTTP_303_SEE_OTHER)
    user_identity.remove_user_identity(response)
    return response


@router.post("/refresh")
async def refresh_token(
    user: Annotated[User, Depends(require_user_identity)],
    response: Response,
) -> None:
    """Issue a new token for the user, extending their session by 1 hour."""
    user_identity.issue_user_identity(user, response)


@router.get("/me")
async def me(
    user: Annotated[Union[User, None], Depends(use_user_identity)],
) -> IdentityResponse:
    log.info(user)
    if not user:
        return IdentityResponse()
    user_record = await mongodb_handler.retrieve_one(
        Collection.USERS, {"_id": user.uid}, ["roles", "status", "decision"]
    )

    if not user_record:
        return IdentityResponse(uid=user.uid)

    return IdentityResponse(uid=user.uid, **user_record)


@router.get("/application")
async def application(
    user: Annotated[Union[User, None], Depends(use_user_identity)],
) -> ApplicationData:
    log.info(user)
    if not user:
        return ApplicationData()
    user_record = await mongodb_handler.retrieve_one(
        Collection.USERS, {"_id": user.uid}, ["application_data"]
    )

    if not user_record:
        return ApplicationData()

    stored = user_record.get("application_data") or {}
    has_character = all(
        stored.get(field) is not None
        for field in (
            "character_head_index",
            "character_body_index",
            "character_feet_index",
            "character_companion_index",
        )
    )
    has_slurpee = stored.get("slurpee_cup_size") is not None
    if not has_character and not has_slurpee:
        return ApplicationData()

    return ApplicationData(application_data=CharacterIndexes(**stored))


@router.post("/apply", status_code=status.HTTP_201_CREATED)
async def apply(
    user: Annotated[User, Depends(require_user_identity)],
    request: Request,
) -> str:
    form = await request.form()
    data = _parsed_form(form)

    discriminator = get_raw_hacker_discriminator_value(data)
    raw_application_data: Union[
        RawHackerApplicationData, RawZotHacksHackerApplicationData
    ]
    try:
        if discriminator == "hacker":
            raw_application_data = RawHackerApplicationData.model_validate(data)
        elif discriminator == "zothacks_hacker":
            raw_application_data = RawZotHacksHackerApplicationData.model_validate(data)
        else:
            raise ValueError("Cannot determine hacker application type")
    except ValidationError as e:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, str(e))

    return await _apply_flow(user, raw_application_data)


@router.post("/mentor", status_code=status.HTTP_201_CREATED)
async def mentor(
    user: Annotated[User, Depends(require_user_identity)], request: Request
) -> str:
    form = await request.form()
    data = _parsed_form(form)

    # Manually determine model to use
    discriminator = get_raw_mentor_discriminator_value(data)
    raw_application_data: Union[
        RawMentorApplicationData, RawZotHacksMentorApplicationData
    ]
    try:
        if discriminator == "mentor":
            raw_application_data = RawMentorApplicationData.model_validate(data)
        elif discriminator == "zothacks_mentor":
            raw_application_data = RawZotHacksMentorApplicationData.model_validate(data)
        else:
            raise ValueError("Cannot determine mentor application type")
    except ValidationError as e:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, str(e))

    return await _apply_flow(user, raw_application_data)


@router.post("/volunteer", status_code=status.HTTP_201_CREATED)
async def volunteer(
    user: Annotated[User, Depends(require_user_identity)],
    raw_application_data: Annotated[RawVolunteerApplicationData, Form()],
) -> str:
    return await _apply_flow(user, raw_application_data)


async def _apply_flow(
    user: User,
    raw_application_data: Union[
        RawHackerApplicationData,
        RawMentorApplicationData,
        RawVolunteerApplicationData,
        RawZotHacksHackerApplicationData,
        RawZotHacksMentorApplicationData,
    ],
) -> str:
    """Common flow for all three types of applications."""
    # Check if current datetime is past application deadline
    now = datetime.now(timezone.utc)

    if _is_past_deadline(now):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Applications have closed.")

    # check if user already has a role
    existing_record = await mongodb_handler.retrieve_one(
        Collection.USERS, {"_id": user.uid, "roles": {"$exists": True}}, ["roles"]
    )

    if existing_record and existing_record.get("roles"):
        log.error(
            "User %s already has role %s but tried to apply.",
            user,
            existing_record["roles"],
        )
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "User already has a role.")

    raw_app_data_dump = raw_application_data.model_dump()

    # Reject unprocessed other values
    for field in FIELDS_SUPPORTING_OTHER:
        value = raw_app_data_dump.get(field)
        if value == "other" or (isinstance(value, list) and "other" in value):
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_ENTITY,
                "Please enable JavaScript on your browser.",
            )

    resume = raw_application_data.resume
    if not isinstance(raw_application_data, RawVolunteerApplicationData) and (
        resume is None or not resume.size or resume.size <= 0
    ):
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            "Resume upload is required.",
        )

    if resume is not None and resume.size and resume.size > 0:
        try:
            resume_url = await resume_handler.upload_resume(
                # TODO: reexamine why adapter is needed
                TypeAdapter(
                    Union[
                        RawHackerApplicationData,
                        RawMentorApplicationData,
                        RawZotHacksHackerApplicationData,
                        RawZotHacksMentorApplicationData,
                    ]
                ).validate_python(raw_application_data),
                resume,
            )
        except TypeError:
            log.info("%s provided invalid resume type.", user)
            raise HTTPException(
                status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, "Invalid resume file type"
            )
        except ValueError:
            log.info("%s provided too large resume.", user)
            raise HTTPException(
                status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "Resume upload is too large"
            )
        except RuntimeError as err:
            log.error("During user %s apply, resume upload: %s", user.uid, err)
            raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)
    else:
        resume_url = None

    application_type = raw_application_data.application_type

    # Note: spreading is assumed to be safe since form data was already validated once
    processed_application_data = TypeAdapter[ProcessedApplicationDataUnion](
        ProcessedApplicationDataUnion
    ).validate_python(
        {
            **raw_app_data_dump,
            "resume_url": resume_url,
            "email": user.email,
            "submission_time": now,
        }
    )

    _add_auto_scores_if_any(processed_application_data)

    applicant = Applicant(
        uid=user.uid,
        first_name=raw_application_data.first_name,
        last_name=raw_application_data.last_name,
        roles=(Role.APPLICANT, Role(application_type)),
        application_data=processed_application_data,
        status=Status.PENDING_REVIEW,
    )

    status_update = applicant_review_processor.get_auto_decision_status_update(
        applicant.model_dump()
    )
    if status_update:
        if "status" in status_update:
            applicant.status = Status(status_update["status"])
        if "auto_decision_reason" in status_update:
            applicant.auto_decision_reason = status_update["auto_decision_reason"]

    # add applicant to database and clear any drafts of this application type
    try:
        await mongodb_handler.raw_update_one(
            Collection.USERS,
            {"_id": user.uid},
            {
                "$set": applicant.model_dump(),
                "$unset": {
                    f"draft_application_data.{application_type}": "",
                },
            },
            upsert=True,
        )
    except RuntimeError:
        log.error("Could not insert applicant %s to MongoDB.", user.uid)
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)

    try:
        await email_handler.send_application_confirmation_email(
            user.email, applicant, application_type
        )
    except Exception:
        log.exception("Could not send application confirmation email for %s.", user.uid)

    # TODO: handle inconsistent results if one service fails

    log.info("%s submitted an application", user.uid)
    return (
        "Thank you for submitting an application to IrvineHacks 2027! Please "
        + "visit https://irvinehacks.com/portal to see your application status."
    )


DraftApplicationType = Literal["Hacker", "Mentor", "Volunteer"]


class DraftApplicationData(BaseModel):
    application_type: DraftApplicationType
    fields: dict[str, Union[str, int, list[str]]]


class DraftApplicationResponse(BaseModel):
    draft_application_data: Union[DraftApplicationData, None] = None


@router.get("/application/draft")
async def get_application_draft(
    user: Annotated[User, Depends(require_user_identity)],
    application_type: DraftApplicationType,
) -> DraftApplicationResponse:
    user_record = await mongodb_handler.retrieve_one(
        Collection.USERS, {"_id": user.uid}, ["draft_application_data"]
    )

    if not user_record:
        return DraftApplicationResponse()

    stored = user_record.get("draft_application_data")
    if not isinstance(stored, dict):
        return DraftApplicationResponse()

    type_draft = stored.get(application_type)
    if not isinstance(type_draft, dict):
        return DraftApplicationResponse()

    fields = type_draft.get("fields") or {}
    if not isinstance(fields, dict):
        return DraftApplicationResponse()

    return DraftApplicationResponse(
        draft_application_data=DraftApplicationData(
            application_type=application_type, fields=fields
        )
    )


@router.post("/application/draft", status_code=status.HTTP_204_NO_CONTENT)
async def save_application_draft(
    user: Annotated[User, Depends(require_user_identity)],
    draft: DraftApplicationData,
) -> None:
    now = datetime.now(timezone.utc)

    if _is_past_deadline(now):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Applications have closed.")

    existing_record = await mongodb_handler.retrieve_one(
        Collection.USERS, {"_id": user.uid, "roles": {"$exists": True}}, ["roles"]
    )

    if existing_record and existing_record.get("roles"):
        log.error(
            "User %s already has role %s but tried to save a draft.",
            user,
            existing_record["roles"],
        )
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "User already has a role.")

    try:
        await mongodb_handler.raw_update_one(
            Collection.USERS,
            {"_id": user.uid},
            {
                "$set": {
                    f"draft_application_data.{draft.application_type}": {
                        "fields": draft.fields,
                    }
                }
            },
            upsert=True,
        )
    except RuntimeError:
        log.error("Could not save draft for user %s to MongoDB.", user.uid)
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)


@router.get("/waiver")
async def request_waiver(
    user: Annotated[User, Depends(require_user_identity)],
) -> RedirectResponse:
    """Request to sign the participant waiver through DocuSign."""
    # TODO: non-applicants might also want to request a waiver
    record = await mongodb_handler.retrieve_one(
        Collection.USERS,
        {"_id": user.uid},
        ["roles", "status", "first_name", "last_name"],
    )

    try:
        applicant = BareApplicant.model_validate(record)
    except ValidationError:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "User is not an applicant.")

    can_request_as_accepted = applicant.status in (
        Status.ACCEPTED,
        Status.WAIVER_SIGNED,
        Status.CONFIRMED,
        Status.ATTENDING,
    )
    can_request_as_waitlisted_hacker = (
        applicant.status == Status.WAITLISTED
        and Role.HACKER in applicant.roles
        and (await _get_waitlist_status()).is_open
    )

    if not can_request_as_accepted and not can_request_as_waitlisted_hacker:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "User cannot request a waiver.")
    if applicant.status in (Status.WAIVER_SIGNED, Status.CONFIRMED, Status.ATTENDING):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Already submitted a waiver.")

    user_name = f"{applicant.first_name} {applicant.last_name}"

    # TODO: email may not match UCInetID format from `docusign_handler._acquire_uid`
    form_url = docusign_handler.waiver_form_url(user.email, user_name)
    return RedirectResponse(form_url, status.HTTP_303_SEE_OTHER)


@router.post("/decline-acceptance")
async def decline_acceptance(
    user: Annotated[User, Depends(require_user_identity)],
) -> RedirectResponse:
    """Allow accepted hackers and mentors to void their own application."""
    user_record = await mongodb_handler.retrieve_one(
        Collection.USERS,
        {
            "_id": user.uid,
            "roles": {
                "$all": [Role.APPLICANT],
                "$in": [Role.HACKER, Role.MENTOR],
            },
        },
        ["status"],
    )

    if not user_record or "status" not in user_record:
        raise HTTPException(status.HTTP_404_NOT_FOUND)

    if user_record["status"] == Status.VOIDED:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Applicant is already voided.")

    allowed_decline_statuses = {
        Status.ACCEPTED,
        Status.WAIVER_SIGNED,
        Status.CONFIRMED,
    }
    if user_record["status"] not in allowed_decline_statuses:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            "Only accepted hackers and mentors can decline their spot.",
        )

    ok = await mongodb_handler.update_one(
        Collection.USERS,
        {"_id": user.uid},
        {"status": Status.VOIDED},
    )
    if not ok:
        raise RuntimeError(f"Error voiding applicant {user.uid}")

    log.info("%s declined their accepted spot.", user.uid)
    return RedirectResponse("/portal", status.HTTP_303_SEE_OTHER)


@router.post("/waiver")
async def waiver_webhook(
    request: Request,
    x_docusign_signature_1: Annotated[str, Header()],
    payload: WebhookPayload,
) -> None:
    """Process webhook from DocuSign Connect."""
    # Note: in practice there can be multiple keys to generate multiple signatures
    # We assume there is only one key and thus pick the first signature
    is_valid_signature = docusign_handler.verify_webhook_signature(
        await request.body(), x_docusign_signature_1
    )

    if payload.event != "envelope-completed":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Unable to process event type.")

    if not is_valid_signature:
        log.error("Waiver Webhook received invalid signature.")
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid signature")

    try:
        await docusign_handler.process_webhook_event(payload)
    except ValueError as err:
        log.exception("During waiver webhook processing: %s", err)
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid payload content.")


DEFAULT_CHECKIN_TIME = "18:00"
LATE_ARRIVAL_MIN = "18:00"
LATE_ARRIVAL_MAX = "19:30"
_TIME_PATTERN = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
MAX_LATE_ARRIVAL_REASON_LENGTH = 2048


def _validate_late_arrival_time(value: str) -> str:
    """Return a cleaned HH:MM string in the allowed late-arrival window."""
    cleaned = value.strip()
    if not _TIME_PATTERN.match(cleaned) or not (
        LATE_ARRIVAL_MIN <= cleaned <= LATE_ARRIVAL_MAX
    ):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Invalid arrival time.",
        )
    return cleaned


def _validate_late_arrival_reason(value: Optional[str]) -> str:
    cleaned = value.strip() if value else ""
    if not cleaned:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Late arrival reason is required.",
        )
    if len(cleaned) > MAX_LATE_ARRIVAL_REASON_LENGTH:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Late arrival reason is too long.",
        )
    return cleaned


@router.post("/rsvp")
async def rsvp(
    user: Annotated[User, Depends(require_user_identity)],
    arrival_time: Annotated[Optional[str], Form()] = None,
    late_arrival_reason: Annotated[Optional[str], Form()] = None,
) -> RedirectResponse:
    """Change user status for RSVP"""
    user_record = await mongodb_handler.retrieve_one(
        Collection.USERS,
        {"_id": user.uid},
        ["status", "first_name", "roles", "decision"],
    )

    if not user_record or "status" not in user_record:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "User must have a status.")

    new_status: Status
    if user_record["status"] == Status.WAIVER_SIGNED:
        new_status = Status.CONFIRMED
    elif user_record["status"] == Status.CONFIRMED:
        new_status = Status.CONFIRMED
    else:
        log.warning(f"User {user.uid} has not signed waiver. Status has not changed.")
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            "Waiver must be signed before being able to RSVP.",
        )

    # Default check-in time is 6:00pm (18:00)
    arrival_value: str = DEFAULT_CHECKIN_TIME
    if arrival_time and arrival_time.strip():
        arrival_value = _validate_late_arrival_time(arrival_time)

    updated_fields: dict[str, Any] = {
        "status": new_status,
        "arrival_time": arrival_value,
    }
    if arrival_value != DEFAULT_CHECKIN_TIME:
        updated_fields["late_arrival_reason"] = _validate_late_arrival_reason(
            late_arrival_reason
        )
    old_status = user_record["status"]
    roles = set(user_record.get("roles", []))
    is_waitlisted_hacker_rsvp = (
        old_status == Status.WAIVER_SIGNED
        and user_record.get("decision") == Decision.WAITLISTED
        and Role.HACKER in roles
    )

    if is_waitlisted_hacker_rsvp:
        waitlist_status = await _get_waitlist_status()
        if not waitlist_status.is_open:
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "There are no waitlist spots available.",
            )

        if not await _reserve_waitlist_spot():
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "There are no waitlist spots available.",
            )

        try:
            did_confirm = await mongodb_handler.update_one(
                Collection.USERS,
                {
                    "_id": user.uid,
                    "roles": {"$all": [Role.APPLICANT, Role.HACKER]},
                    "decision": Decision.WAITLISTED,
                    "status": Status.WAIVER_SIGNED,
                },
                updated_fields,
            )
        except RuntimeError:
            await _release_waitlist_spot()
            raise

        if not did_confirm:
            await _release_waitlist_spot()
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "This waitlist spot could not be claimed.",
            )
    else:
        await mongodb_handler.update_one(
            Collection.USERS, {"_id": user.uid}, updated_fields
        )

    log.info(f"User {user.uid} changed status from {old_status} to {new_status}.")

    if old_status == Status.WAIVER_SIGNED and new_status == Status.CONFIRMED:
        try:
            await email_handler.send_rsvp_confirmation_email(
                user.email, user_record.get("first_name", user.email.split("@")[0])
            )
        except RuntimeError:
            log.error("Could not send RSVP email with SES to %s.", user.uid)
            raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)

    return RedirectResponse("/portal", status.HTTP_303_SEE_OTHER)


@router.get("/rsvp/late-arrival")
async def get_arrival_time(
    user: Annotated[User, Depends(require_user_identity)],
) -> dict[str, Any]:
    """Get the current arrival time and any pending edit request for the user."""
    user_record = await mongodb_handler.retrieve_one(
        Collection.USERS,
        {"_id": user.uid},
        [
            "arrival_time",
            "late_arrival_reason",
            "late_arrival_edit_request",
            "late_arrival_edit_reason",
        ],
    )
    if not user_record:
        return {
            "arrival_time": None,
            "late_arrival_reason": None,
            "late_arrival_edit_request": None,
            "late_arrival_edit_reason": None,
        }
    return {
        "arrival_time": user_record.get("arrival_time"),
        "late_arrival_reason": user_record.get("late_arrival_reason"),
        "late_arrival_edit_request": user_record.get("late_arrival_edit_request"),
        "late_arrival_edit_reason": user_record.get("late_arrival_edit_reason"),
    }


@router.post("/rsvp/late-arrival")
async def rsvp_late_arrival(
    user: Annotated[User, Depends(require_user_identity)],
    arrival_time: Annotated[Optional[str], Form()] = None,
    late_arrival_reason: Annotated[Optional[str], Form()] = None,
) -> RedirectResponse:
    """Submit or update expected arrival time (default 6pm; Friday 6pm–7:30pm).

    First submission sets arrival_time directly. Subsequent submissions create a
    pending edit request requiring director/check-in lead approval.
    """
    user_record = await mongodb_handler.retrieve_one(
        Collection.USERS,
        {"_id": user.uid},
        ["status", "arrival_time"],
    )

    if not user_record or "status" not in user_record:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "User must have a status.")

    if user_record["status"] != Status.CONFIRMED:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            "You must RSVP before setting an arrival time.",
        )

    arrival_value: str = DEFAULT_CHECKIN_TIME
    if arrival_time and arrival_time.strip():
        arrival_value = _validate_late_arrival_time(arrival_time)
    reason_value = _validate_late_arrival_reason(late_arrival_reason)

    current_time = user_record.get("arrival_time", DEFAULT_CHECKIN_TIME)
    already_has_late_time = (
        current_time is not None and current_time != DEFAULT_CHECKIN_TIME
    )

    if already_has_late_time:
        if arrival_value == current_time:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                "Please choose a new arrival time before submitting.",
            )
        await mongodb_handler.update_one(
            Collection.USERS,
            {"_id": user.uid},
            {
                "late_arrival_edit_request": arrival_value,
                "late_arrival_edit_reason": reason_value,
            },
        )
        log.info(f"User {user.uid} requested edit of arrival_time to {arrival_value}.")
    else:
        await mongodb_handler.update_one(
            Collection.USERS,
            {"_id": user.uid},
            {"arrival_time": arrival_value, "late_arrival_reason": reason_value},
        )
        log.info(f"User {user.uid} set arrival_time to {arrival_value}.")

    return RedirectResponse("/portal", status.HTTP_303_SEE_OTHER)


@router.get("/wallet/pass")
async def wallet_checkin_pass(
    user: Annotated[User, Depends(require_user_identity)],
) -> WalletPassResponse:
    """Provide an 'Add to Google Wallet' save URL for the ZotHacks
    applicant check-in pass; the barcode encodes the user's uid."""
    if hackathon_name_ctx.get() != HackathonName.ZOTHACKS:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Wallet check-in passes are only available for ZotHacks.",
        )

    user_record = await mongodb_handler.retrieve_one(
        Collection.USERS, {"_id": user.uid}, ["first_name", "last_name"]
    )
    full_name = None
    if user_record and user_record.get("first_name") and user_record.get("last_name"):
        full_name = f"{user_record['first_name']} {user_record['last_name']}"

    try:
        save_url = google_wallet_handler.build_checkin_pass_save_url(
            user.uid, full_name
        )
    except Exception:
        log.exception("Could not build Google Wallet pass for %s.", user.uid)
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR)

    return WalletPassResponse(save_url=save_url)


def _parsed_form(form: FormData) -> dict[str, Any]:
    """Manually parse form data.
    This function combines repeated keys into lists

    Normally, FastAPI will automatically parse the same key into a list
    ex. ...skills=Java&skills=C&skills=C++ will be parsed as ["Java", "C", "C++"]

    This function is needed for the application forms  because
    discriminated unions don't work with FastAPI's Annotated Form()
    """

    # Fields that should always be lists, even with single values
    MULTI_SELECT_FIELDS = {
        "pronouns",
        "mentor_type",
        "tech_experienced_technologies",
        "hardware_experienced_technologies",
        "design_experienced_tools",
        "ih_reference",
        "areas_interested",
        "dietary_restrictions",
        "skills",
        "friday_availability",
        "saturday_availability",
        "sunday_availability",
        "slurpee_toppings",
    }

    data: dict[str, Any] = {}
    for k, v in form.multi_items():
        if k in data:
            if isinstance(data[k], list):
                data[k].append(v)
            else:
                data[k] = [data[k], v]
        else:
            data[k] = v

    # Ensure multi-select fields are always lists
    for field in MULTI_SELECT_FIELDS:
        if field in data and not isinstance(data[field], list):
            data[field] = [data[field]]

    return data


def _add_auto_scores_if_any(
    processed_application_data: ProcessedApplicationDataUnion,
) -> None:
    if not isinstance(
        processed_application_data, ProcessedZotHacksHackerApplicationData
    ):
        return

    # Only hackathon_experience is auto-scored for now
    processed_application_data.global_field_scores = {
        "hackathon_experience": HACKATHON_EXPERIENCE_SCORE_MAP[
            processed_application_data.hackathon_experience
        ]
    }
