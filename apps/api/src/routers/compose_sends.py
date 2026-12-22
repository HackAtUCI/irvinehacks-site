from datetime import datetime, timedelta, timezone
from logging import getLogger
from typing import Any, Mapping, Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from admin import email_library, email_rendering, email_sending, recipient_resolver
from auth.authorization import require_role
from auth.user_identity import User, utc_now
from models.email_compose import Person
from models.email_library import EmailContent
from models.user_record import Role
from services import mongodb_handler, ses_handler
from services.mongodb_handler import Collection

log = getLogger(__name__)

require_director = require_role({Role.DIRECTOR})
router = APIRouter(dependencies=[Depends(require_director)])

NO_SENDER = "Choose who the email is from."
NO_SUBJECT = "Add a subject before sending."
NO_RECIPIENTS = "Add someone to send to."
ALL_RECEIVED = "Everyone here already got this email."
NOT_FOUND = "That send no longer exists."
IN_PROGRESS = "This batch is already being sent. Try again in a moment."
SEND_FAILED = "Some emails in this batch didn't send. Try again to continue."

STALE_AFTER = timedelta(minutes=5)
SEND_FIELDS = [
    "_id",
    "subject_html",
    "to_summary",
    "sent_by",
    "started_at",
    "total",
    "delivered",
    "failed",
    "completed_at",
]


class Sender(BaseModel):
    key: str
    label: str
    email: str
    name: str


class SenderOptions(BaseModel):
    senders: list[Sender]
    reply_to: str


class SendRequest(EmailContent):
    sender: str
    template_id: Optional[str] = None
    skip_received: bool = True


class SendEstimate(BaseModel):
    total: int
    already_received: int


class SendCreated(BaseModel):
    send_id: str
    total: int
    skipped: int


class BatchResult(BaseModel):
    processed: int
    remaining: int
    complete: bool
    sent_count: int
    failed: list[str]


class SendStatus(BaseModel):
    id: str
    subject: str
    to_summary: str
    sent_by_name: Optional[str]
    started_at: datetime
    total: int
    sent_count: int
    failed: list[str]
    complete: bool


async def _people(request: SendRequest) -> tuple[list[Person], set[str]]:
    resolved = await recipient_resolver.resolve_recipients(request.recipients)
    received = await email_sending.already_received(
        request.template_id, resolved.personalized
    )
    return resolved.personalized, received


@router.get("/senders")
async def list_senders() -> SenderOptions:
    return SenderOptions(
        senders=[
            Sender(key=key, label=ses_handler.SENDER_LABELS[key], email=e, name=n)
            for key, (e, n) in ses_handler.SENDERS.items()
        ],
        reply_to=ses_handler.REPLY_TO_EMAIL,
    )


@router.post("/sends/estimate")
async def estimate_send(request: SendRequest) -> SendEstimate:
    people, received = await _people(request)
    already = sum(1 for person in people if person.email in received)
    total = len(people) - (already if request.skip_received else 0)
    return SendEstimate(total=total, already_received=already)


@router.post("/sends", status_code=status.HTTP_201_CREATED)
async def create_send(
    request: SendRequest, user: User = Depends(require_director)
) -> SendCreated:
    if request.sender not in ses_handler.SENDERS:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, NO_SENDER)
    if email_sending.is_blank(request.subject_html):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, NO_SUBJECT)

    resolved = await recipient_resolver.resolve_recipients(request.recipients)
    people = resolved.personalized
    if not people:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, NO_RECIPIENTS)

    skipped = 0
    if request.skip_received:
        received = await email_sending.already_received(request.template_id, people)
        kept = [person for person in people if person.email not in received]
        skipped = len(people) - len(kept)
        people = kept
    if not people:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, ALL_RECEIVED)

    send_id = uuid4().hex
    await mongodb_handler.insert(
        Collection.EMAIL_SENDS,
        {
            "_id": send_id,
            "template_id": request.template_id,
            "sender": request.sender,
            "subject_html": email_rendering.sanitize_html(request.subject_html),
            "body_html": email_sending.body_with_signature(request),
            "recipients": [person.model_dump() for person in people],
            "cc": resolved.cc,
            "bcc": resolved.bcc,
            "to_summary": email_sending.to_summary(request.recipients),
            "total": len(people),
            "next_index": 0,
            "delivered": [],
            "failed": [],
            "sent_by": user.uid,
            "started_at": utc_now(),
            "completed_at": None,
        },
    )
    log.info("%s started send %s to %d people", user.uid, send_id, len(people))
    return SendCreated(send_id=send_id, total=len(people), skipped=skipped)


async def _find_send(send_id: str) -> dict[str, Any]:
    send = await mongodb_handler.retrieve_one(Collection.EMAIL_SENDS, {"_id": send_id})
    if send is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NOT_FOUND)
    return send


def _batch_result(send: Mapping[str, Any], processed: int) -> BatchResult:
    remaining = send["total"] - send["next_index"]
    return BatchResult(
        processed=processed,
        remaining=remaining,
        complete=send["completed_at"] is not None,
        sent_count=len(send["delivered"]),
        failed=send["failed"],
    )


@router.post("/sends/{send_id}/batch")
async def send_batch(send_id: str) -> BatchResult:
    send = await _find_send(send_id)
    start = send["next_index"]
    end = min(start + email_sending.BATCH_SIZE, send["total"])
    if start >= end:
        if send["completed_at"] is None:
            await _finish_abandoned(send_id, send)
            send = await _find_send(send_id)
        return _batch_result(send, 0)

    claimed = await mongodb_handler.raw_update_one(
        Collection.EMAIL_SENDS,
        {"_id": send_id, "next_index": start},
        {"$set": {"next_index": end, "claimed_at": utc_now()}},
    )
    if not claimed:
        raise HTTPException(status.HTTP_409_CONFLICT, IN_PROGRESS)

    people = [Person.model_validate(p) for p in send["recipients"][start:end]]
    emails = [person.email for person in people]
    envelopes = [email_sending.personal_envelope(send, person) for person in people]
    try:
        await ses_handler.send_composed(envelopes)
        failed = False
    except Exception:
        log.exception("Send %s failed for %d people", send_id, len(emails))
        failed = True

    outcome = "failed" if failed else "delivered"
    await mongodb_handler.raw_update_one(
        Collection.EMAIL_SENDS,
        {"_id": send_id},
        {"$push": {outcome: {"$each": emails}}},
    )
    if end == send["total"]:
        await _finish(send_id, send)
    if failed:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, SEND_FAILED)
    return _batch_result(await _find_send(send_id), len(people))


async def _finish_abandoned(send_id: str, send: Mapping[str, Any]) -> None:
    claimed_at: Optional[datetime] = send.get("claimed_at")
    if claimed_at is not None:
        if claimed_at.tzinfo is None:
            claimed_at = claimed_at.replace(tzinfo=timezone.utc)
        if utc_now() - claimed_at < STALE_AFTER:
            raise HTTPException(status.HTTP_409_CONFLICT, IN_PROGRESS)

    took_over = await mongodb_handler.raw_update_one(
        Collection.EMAIL_SENDS,
        {"_id": send_id, "completed_at": None, "claimed_at": send.get("claimed_at")},
        {"$set": {"claimed_at": utc_now()}},
    )
    if not took_over:
        raise HTTPException(status.HTTP_409_CONFLICT, IN_PROGRESS)

    accounted = {*send["delivered"], *send["failed"]}
    lost = [p["email"] for p in send["recipients"] if p["email"] not in accounted]
    if lost:
        log.warning("Send %s: %d people were never confirmed", send_id, len(lost))
        await mongodb_handler.raw_update_one(
            Collection.EMAIL_SENDS,
            {"_id": send_id},
            {"$push": {"failed": {"$each": lost}}},
        )
    await _finish(send_id, send)


async def _finish(send_id: str, send: Mapping[str, Any]) -> None:
    if send["cc"] or send["bcc"]:
        try:
            await ses_handler.send_composed([email_sending.copy_envelope(send)])
        except Exception:
            log.exception("Send %s: the CC/BCC copy failed", send_id)
            await mongodb_handler.raw_update_one(
                Collection.EMAIL_SENDS,
                {"_id": send_id},
                {"$push": {"failed": {"$each": [*send["cc"], *send["bcc"]]}}},
            )
    await mongodb_handler.raw_update_one(
        Collection.EMAIL_SENDS, {"_id": send_id}, {"$set": {"completed_at": utc_now()}}
    )


def _status(send: Mapping[str, Any], names: Mapping[str, str]) -> SendStatus:
    return SendStatus(
        id=str(send["_id"]),
        subject=email_sending.subject_text(send["subject_html"]),
        to_summary=send["to_summary"],
        sent_by_name=names.get(send["sent_by"]),
        started_at=send["started_at"],
        total=send["total"],
        sent_count=len(send["delivered"]),
        failed=send["failed"],
        complete=send["completed_at"] is not None,
    )


@router.get("/sends")
async def list_sends() -> list[SendStatus]:
    sends = await mongodb_handler.retrieve(
        Collection.EMAIL_SENDS, {}, SEND_FIELDS, sort=[("started_at", -1)]
    )
    names = await email_library.director_names({str(s["sent_by"]) for s in sends})
    return [_status(send, names) for send in sends]


@router.get("/sends/{send_id}")
async def get_send(send_id: str) -> SendStatus:
    send = await mongodb_handler.retrieve_one(
        Collection.EMAIL_SENDS, {"_id": send_id}, SEND_FIELDS
    )
    if send is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NOT_FOUND)
    names = await email_library.director_names({send["sent_by"]})
    return _status(send, names)
