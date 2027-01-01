import base64
import hashlib
import hmac
import json
from copy import deepcopy
from unittest.mock import AsyncMock, Mock, patch
from uuid import uuid4

from fastapi import FastAPI
from fastapi.testclient import TestClient
from test_docusign_handler import SAMPLE_WEBHOOK_PAYLOAD

from auth.user_identity import User, require_user_identity
from models.user_record import Role, Status
from routers import user
from services import docusign_handler

app = FastAPI()
app.include_router(user.router)

client = TestClient(app)


def test_accepted_user_can_request_waiver() -> None:
    """Test accepted applicant can request signing waiver."""
    uid = "edu.uci.hack"
    app.dependency_overrides[require_user_identity] = lambda: User(
        uid=uid, email="hack@uci.edu"
    )

    with patch("services.mongodb_handler.retrieve_one", autospec=True) as retrieve_one:
        retrieve_one.return_value = {
            "_id": uid,
            "first_name": "Riley",
            "last_name": "Wong",
            "roles": (Role.APPLICANT,),
            "status": Status.ACCEPTED,
        }
        res = client.get("/waiver", follow_redirects=False)

    assert res.status_code == 303
    location = res.headers["location"]
    assert "docusign.net" in location
    assert "Participant_Email=hack%40uci.edu" in location
    assert "Participant_UserName=Riley+Wong" in location

    app.dependency_overrides = {}


def test_cannot_request_waiver_if_already_signed() -> None:
    """Test applicant who already signed waiver cannot re-request signing."""
    uid = "edu.uci.hack"
    app.dependency_overrides[require_user_identity] = lambda: User(
        uid=uid, email="hack@uci.edu"
    )

    with patch("services.mongodb_handler.retrieve_one", autospec=True) as retrieve_one:
        retrieve_one.return_value = {
            "_id": uid,
            "first_name": "John",
            "last_name": "Hancock",
            "roles": (Role.APPLICANT,),
            "status": Status.WAIVER_SIGNED,
        }
        res = client.get("/waiver")
    assert res.status_code == 403

    app.dependency_overrides = {}


@patch("routers.user._get_waitlist_status", autospec=True)
def test_waitlisted_hacker_can_request_waiver_when_spots_are_open(
    mock_get_waitlist_status: AsyncMock,
) -> None:
    """Waitlisted hackers can sign the waiver once waitlist spots open."""
    uid = "edu.uci.hack"
    app.dependency_overrides[require_user_identity] = lambda: User(
        uid=uid, email="hack@uci.edu"
    )
    mock_get_waitlist_status.return_value = user.WaitlistStatus(
        is_started=True,
        is_open=True,
        capacity=2,
        claimed_count=0,
        remaining_spots=2,
    )

    with patch("services.mongodb_handler.retrieve_one", autospec=True) as retrieve_one:
        retrieve_one.return_value = {
            "_id": uid,
            "first_name": "Riley",
            "last_name": "Wong",
            "roles": (Role.APPLICANT, Role.HACKER),
            "status": Status.WAITLISTED,
        }
        res = client.get("/waiver", follow_redirects=False)

    assert res.status_code == 303

    app.dependency_overrides = {}


def test_invalid_webhook_payload_is_rejected() -> None:
    """Webhook endpoint rejects payloads that are not signed properly."""
    res = client.post(
        "/waiver",
        json=SAMPLE_WEBHOOK_PAYLOAD,
        headers={"x-docusign-signature-1": "bad-signature"},
    )
    assert res.status_code == 400


@patch("services.docusign_handler.verify_webhook_signature", autospec=True)
def test_unknown_powerform_is_rejected(mock_verify_webhook_signature: Mock) -> None:
    """Webhook endpoint rejects unknown PowerForms."""
    mock_verify_webhook_signature.return_value = True

    invalid_webhook_payload = deepcopy(SAMPLE_WEBHOOK_PAYLOAD)
    summary = invalid_webhook_payload["data"]["envelopeSummary"]
    summary["powerForm"]["powerFormId"] = str(uuid4())
    res = client.post(
        "/waiver",
        json=invalid_webhook_payload,
        headers={"x-docusign-signature-1": "test-signature"},
    )

    mock_verify_webhook_signature.assert_called_once()
    assert res.status_code == 400


@patch("services.docusign_handler.process_webhook_event", autospec=True)
def test_valid_webhook_payload_is_fine(mock_process_webhook_event: AsyncMock) -> None:
    """Test valid content signature can be verified."""
    docusign_handler.DOCUSIGN_HMAC_KEY = "sample-key"
    payload = json.dumps(SAMPLE_WEBHOOK_PAYLOAD, separators=(",", ":")).encode()
    signature = base64.b64encode(
        hmac.new(b"sample-key", payload, hashlib.sha256).digest()
    ).decode()
    res = client.post(
        "/waiver",
        content=payload,
        headers={
            "content-type": "application/json",
            "x-docusign-signature-1": signature,
        },
    )

    assert res.status_code == 200
    mock_process_webhook_event.assert_awaited_once()

    docusign_handler.DOCUSIGN_HMAC_KEY = ""
