import copy
from datetime import datetime, timezone
from email.message import EmailMessage
from typing import Any, Iterator, Mapping, Optional
from unittest.mock import MagicMock, patch

import pytest
from fastapi import FastAPI

from auth.user_identity import NativeUser, UserTestClient
from models.user_record import Role
from routers import compose_sends
from services.mongodb_handler import Collection

USER_DIRECTOR = NativeUser(
    ucinetid="dir",
    display_name="Dir",
    email="dir@uci.edu",
    affiliations=["student"],
)
USER_REVIEWER = NativeUser(
    ucinetid="alicia",
    display_name="Alicia",
    email="alicia@uci.edu",
    affiliations=["student"],
)

DIRECTOR = {
    "_id": "edu.uci.dir",
    "roles": [Role.ORGANIZER, Role.DIRECTOR],
    "first_name": "Dana",
}
REVIEWER = {"_id": "edu.uci.alicia", "roles": ["Organizer", "Hacker Reviewer"]}


def hacker(uid: str, first_name: str, **extra: Any) -> dict[str, Any]:
    return {
        "_id": f"edu.uci.{uid}",
        "roles": ["Hacker"],
        "first_name": first_name,
        "status": "ACCEPTED",
        "decision": "ACCEPTED",
        **extra,
    }


HACKERS = {"type": "role", "role": "Hacker"}

app = FastAPI()
app.include_router(compose_sends.router)

director_client = UserTestClient(USER_DIRECTOR, app)
reviewer_client = UserTestClient(USER_REVIEWER, app)


def _matches(doc: Mapping[str, Any], query: Mapping[str, Any]) -> bool:
    for key, cond in query.items():
        value = doc.get(key)
        if isinstance(cond, dict):
            if "$exists" in cond and (key in doc) != cond["$exists"]:
                return False
            if "$in" in cond:
                options = list(cond["$in"])
                values = value if isinstance(value, list) else [value]
                if not any(v in options for v in values):
                    return False
        elif isinstance(value, list):
            if cond not in value:
                return False
        elif value != cond:
            return False
    return True


class FakeDB:
    def __init__(self, users: list[dict[str, Any]]) -> None:
        self.data: dict[Collection, list[dict[str, Any]]] = {
            Collection.USERS: [DIRECTOR, REVIEWER, *users],
            Collection.EMAIL_SENDS: [],
            Collection.EMAILS: [],
        }
        self.claim_fails = False

    def _find(self, collection: Collection, query: Mapping[str, Any]) -> list[Any]:
        return [d for d in self.data[collection] if _matches(d, query)]

    async def retrieve_one(
        self, collection: Collection, query: Mapping[str, Any], fields: Any = None
    ) -> Optional[dict[str, Any]]:
        found = self._find(collection, query)
        return copy.deepcopy(found[0]) if found else None

    async def retrieve(
        self,
        collection: Collection,
        query: Mapping[str, Any],
        fields: Any = None,
        sort: Optional[list[tuple[str, int]]] = None,
    ) -> list[dict[str, Any]]:
        found = copy.deepcopy(self._find(collection, query))
        for key, direction in reversed(sort or []):
            found.sort(key=lambda d: d[key], reverse=direction < 0)
        return found

    async def insert(self, collection: Collection, doc: Mapping[str, Any]) -> str:
        self.data[collection].append(copy.deepcopy(dict(doc)))
        return str(doc["_id"])

    async def raw_update_one(
        self,
        collection: Collection,
        query: Mapping[str, Any],
        update: Mapping[str, Any],
        *,
        upsert: bool = False,
    ) -> bool:
        if self.claim_fails and "next_index" in query:
            return False
        found = self._find(collection, query)
        if not found:
            return False
        doc = found[0]
        for key, value in update.get("$set", {}).items():
            doc[key] = value
        for key, value in update.get("$inc", {}).items():
            doc[key] = doc.get(key, 0) + value
        for key, value in update.get("$push", {}).items():
            items = value["$each"] if isinstance(value, dict) else [value]
            doc.setdefault(key, []).extend(items)
        return True

    @property
    def send(self) -> dict[str, Any]:
        [doc] = self.data[Collection.EMAIL_SENDS]
        return doc


@pytest.fixture
def db() -> Iterator[FakeDB]:
    fake = FakeDB(
        [
            hacker("petr", "Peter"),
            hacker("ada", "Ada", rsvp_reminder_email_sent_at="2026-01-01"),
            hacker("zot", "Zot"),
        ]
    )
    with patch.multiple(
        "services.mongodb_handler",
        retrieve_one=fake.retrieve_one,
        retrieve=fake.retrieve,
        insert=fake.insert,
        raw_update_one=fake.raw_update_one,
    ):
        yield fake


@pytest.fixture
def sent() -> Iterator[MagicMock]:
    with patch("services.ses_handler._send_envelopes") as mock:
        yield mock


def all_sent(mock: MagicMock) -> list[tuple[EmailMessage, list[str]]]:
    return [item for call in mock.call_args_list for item in call.args[0]]


def send_body(**overrides: Any) -> dict[str, Any]:
    return {
        "subject_html": '<p>Hi <span data-field="first_name">First name</span></p>',
        "body_html": "<p>Welcome<script>x</script></p>",
        "recipients": {"to": [HACKERS], "cc": [], "bcc": []},
        "include_signature": False,
        "sender": "general",
        **overrides,
    }


def test_sending_requires_director(db: FakeDB, sent: MagicMock) -> None:
    assert reviewer_client.get("/senders").status_code == 403
    assert reviewer_client.post("/sends", json=send_body()).status_code == 403
    assert reviewer_client.post("/sends/x/batch").status_code == 403
    assert reviewer_client.get("/sends").status_code == 403
    sent.assert_not_called()


def test_senders_lists_every_from_address(db: FakeDB) -> None:
    res = director_client.get("/senders")

    assert res.status_code == 200
    data = res.json()
    assert [s["key"] for s in data["senders"]] == ["general", "hacker", "mentor"]
    assert data["reply_to"] == "hack@uci.edu"


def test_create_send_freezes_recipients(db: FakeDB, sent: MagicMock) -> None:
    res = director_client.post(
        "/sends", json=send_body(include_signature=True, sender="hacker")
    )

    assert res.status_code == 201
    assert res.json()["total"] == 3
    doc = db.send
    assert [r["email"] for r in doc["recipients"]] == [
        "petr@uci.edu",
        "ada@uci.edu",
        "zot@uci.edu",
    ]
    assert "<script>" not in doc["body_html"]
    assert "Best regards" in doc["body_html"]
    assert doc["next_index"] == 0
    assert doc["sent_by"] == "edu.uci.dir"
    assert doc["sender"] == "hacker"
    sent.assert_not_called()


@pytest.mark.parametrize(
    "overrides, message",
    [
        ({"sender": "nobody"}, "Choose who the email is from."),
        ({"subject_html": "<p> </p>"}, "Add a subject before sending."),
        (
            {"recipients": {"to": [], "cc": [], "bcc": []}},
            "Add someone to send to.",
        ),
    ],
)
def test_create_send_rejects(
    db: FakeDB, overrides: dict[str, Any], message: str
) -> None:
    res = director_client.post("/sends", json=send_body(**overrides))

    assert res.status_code == 422
    assert res.json()["detail"] == message
    assert db.data[Collection.EMAIL_SENDS] == []


def test_skips_people_the_old_button_reached(db: FakeDB) -> None:
    body = send_body(template_id="starter-rsvp-reminder")

    estimate = director_client.post("/sends/estimate", json=body).json()
    res = director_client.post("/sends", json=body)

    assert estimate == {"total": 2, "already_received": 1}
    assert res.json() == {"send_id": db.send["_id"], "total": 2, "skipped": 1}
    assert "ada@uci.edu" not in [r["email"] for r in db.send["recipients"]]


def test_skip_can_be_turned_off(db: FakeDB) -> None:
    body = send_body(template_id="starter-rsvp-reminder", skip_received=False)

    estimate = director_client.post("/sends/estimate", json=body).json()
    res = director_client.post("/sends", json=body)

    assert estimate == {"total": 3, "already_received": 1}
    assert res.json()["total"] == 3


def test_skips_people_an_earlier_send_reached(db: FakeDB, sent: MagicMock) -> None:
    body = send_body(template_id="t1")
    with patch("admin.email_sending.BATCH_SIZE", 1):
        director_client.post("/sends", json=body)
        send_id = db.send["_id"]
        director_client.post(f"/sends/{send_id}/batch")
        sent.side_effect = RuntimeError("SES is down")
        director_client.post(f"/sends/{send_id}/batch")

    estimate = director_client.post("/sends/estimate", json=body).json()
    assert estimate == {"total": 2, "already_received": 1}


def test_everyone_already_received(db: FakeDB) -> None:
    db.data[Collection.USERS] = [
        DIRECTOR,
        hacker("ada", "Ada", rsvp_reminder_email_sent_at="2026-01-01"),
    ]

    res = director_client.post(
        "/sends", json=send_body(template_id="starter-rsvp-reminder")
    )

    assert res.status_code == 422
    assert res.json()["detail"] == "Everyone here already got this email."


def test_batches_send_personalized_emails(db: FakeDB, sent: MagicMock) -> None:
    body = send_body(
        recipients={
            "to": [HACKERS],
            "cc": [{"type": "address", "email": "boss@uci.edu"}],
            "bcc": [{"type": "address", "email": "log@uci.edu"}],
        }
    )
    with patch("admin.email_sending.BATCH_SIZE", 2):
        send_id = director_client.post("/sends", json=body).json()["send_id"]
        first = director_client.post(f"/sends/{send_id}/batch").json()
        assert len(all_sent(sent)) == 2
        second = director_client.post(f"/sends/{send_id}/batch").json()

    assert first == {
        "processed": 2,
        "remaining": 1,
        "complete": False,
        "sent_count": 2,
        "failed": [],
    }
    assert second["complete"] is True
    assert second["sent_count"] == 3

    emails = all_sent(sent)
    message, envelope = emails[0]
    assert envelope == ["petr@uci.edu"]
    assert message["To"] == "petr@uci.edu"
    assert message["Cc"] == "boss@uci.edu"
    assert message["Reply-To"] == "hack@uci.edu"
    assert message["Subject"] == "Hi Peter"
    html = message.get_body(preferencelist=("html",))
    assert html is not None and "Welcome" in html.get_content()

    copy_message, copy_envelope = emails[-1]
    assert len(emails) == 4
    assert copy_envelope == ["boss@uci.edu", "log@uci.edu"]
    assert copy_message["To"] == "boss@uci.edu"
    copy_html = copy_message.get_body(preferencelist=("html",))
    assert copy_html is not None
    assert "Copy of an email sent to 3 people: All Hackers" in copy_html.get_content()
    assert db.send["completed_at"] is not None


def test_no_copy_without_cc_or_bcc(db: FakeDB, sent: MagicMock) -> None:
    send_id = director_client.post("/sends", json=send_body()).json()["send_id"]

    res = director_client.post(f"/sends/{send_id}/batch").json()

    assert res["complete"] is True
    assert len(all_sent(sent)) == 3


def test_second_claim_on_the_same_batch_conflicts(db: FakeDB, sent: MagicMock) -> None:
    send_id = director_client.post("/sends", json=send_body()).json()["send_id"]
    db.claim_fails = True

    res = director_client.post(f"/sends/{send_id}/batch")

    assert res.status_code == 409
    sent.assert_not_called()


def test_failed_batch_is_recorded_and_not_resent(db: FakeDB, sent: MagicMock) -> None:
    with patch("admin.email_sending.BATCH_SIZE", 2):
        send_id = director_client.post("/sends", json=send_body()).json()["send_id"]
        sent.side_effect = RuntimeError("SES is down")
        failed = director_client.post(f"/sends/{send_id}/batch")
        sent.side_effect = None
        sent.reset_mock()
        resumed = director_client.post(f"/sends/{send_id}/batch").json()

    assert failed.status_code == 502
    assert db.send["failed"] == ["petr@uci.edu", "ada@uci.edu"]
    assert resumed["complete"] is True
    assert resumed["failed"] == ["petr@uci.edu", "ada@uci.edu"]
    assert [envelope for _, envelope in all_sent(sent)] == [["zot@uci.edu"]]


def test_completed_send_does_nothing(db: FakeDB, sent: MagicMock) -> None:
    send_id = director_client.post("/sends", json=send_body()).json()["send_id"]
    director_client.post(f"/sends/{send_id}/batch")
    sent.reset_mock()

    res = director_client.post(f"/sends/{send_id}/batch").json()

    assert res["processed"] == 0
    assert res["complete"] is True
    sent.assert_not_called()


def _abandon_last_batch(db: FakeDB, claimed_at: datetime) -> str:
    send_id: str = director_client.post("/sends", json=send_body()).json()["send_id"]
    db.send["next_index"] = db.send["total"]
    db.send["claimed_at"] = claimed_at
    db.send["delivered"] = ["petr@uci.edu"]
    return send_id


def test_batch_waits_while_the_last_batch_is_sending(
    db: FakeDB, sent: MagicMock
) -> None:
    send_id = _abandon_last_batch(db, datetime.now(timezone.utc))

    res = director_client.post(f"/sends/{send_id}/batch")

    assert res.status_code == 409
    assert db.send["completed_at"] is None
    sent.assert_not_called()


def test_abandoned_last_batch_finishes_with_the_rest_failed(
    db: FakeDB, sent: MagicMock
) -> None:
    send_id = _abandon_last_batch(db, datetime(2026, 1, 1, tzinfo=timezone.utc))

    res = director_client.post(f"/sends/{send_id}/batch").json()

    assert res["complete"] is True
    assert res["sent_count"] == 1
    assert res["failed"] == ["ada@uci.edu", "zot@uci.edu"]
    sent.assert_not_called()


def test_missing_send(db: FakeDB) -> None:
    assert director_client.post("/sends/nope/batch").status_code == 404
    assert director_client.get("/sends/nope").status_code == 404


def test_list_sends_newest_first(db: FakeDB, sent: MagicMock) -> None:
    director_client.post("/sends", json=send_body())
    director_client.post("/sends", json=send_body(subject_html="<p>Second</p>"))
    db.data[Collection.EMAIL_SENDS][0]["started_at"] = datetime(
        2026, 1, 1, tzinfo=timezone.utc
    )
    first_id = db.data[Collection.EMAIL_SENDS][0]["_id"]
    director_client.post(f"/sends/{first_id}/batch")

    res = director_client.get("/sends")

    assert res.status_code == 200
    data = res.json()
    assert [s["subject"] for s in data] == ["Second", "Hi {First name}"]
    assert data[1]["to_summary"] == "All Hackers"
    assert data[1]["sent_by_name"] == "Dana"
    assert data[1]["sent_count"] == 3
    assert data[1]["complete"] is True
    assert data[0]["complete"] is False


def test_skips_people_the_old_apply_reminder_reached(db: FakeDB) -> None:
    db.data[Collection.EMAILS].append(
        {"_id": "apply_reminder", "recipients": ["edu.uci.zot"]}
    )
    body = send_body(template_id="starter-apply-reminder")

    estimate = director_client.post("/sends/estimate", json=body).json()

    assert estimate == {"total": 2, "already_received": 1}
