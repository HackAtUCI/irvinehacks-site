from unittest.mock import AsyncMock, patch

from fastapi import FastAPI

from auth.user_identity import NativeUser, UserTestClient
from models.user_record import Role
from admin import email_signature
from routers import compose
from utils.hackathon_context import HackathonName, hackathon_name_ctx

USER_REVIEWER = NativeUser(
    ucinetid="alicia",
    display_name="Alicia",
    email="alicia@uci.edu",
    affiliations=["student"],
)

USER_DIRECTOR = NativeUser(
    ucinetid="dir",
    display_name="Dir",
    email="dir@uci.edu",
    affiliations=["student"],
)

HACKER_REVIEWER_IDENTITY = {
    "_id": "edu.uci.alicia",
    "roles": ["Organizer", "Hacker Reviewer"],
}

DIRECTOR_IDENTITY = {"_id": "edu.uci.dir", "roles": [Role.ORGANIZER, Role.DIRECTOR]}

app = FastAPI()
app.include_router(compose.router)

reviewer_client = UserTestClient(USER_REVIEWER, app)
director_client = UserTestClient(USER_DIRECTOR, app)


@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_preview_requires_director(mock_retrieve_one: AsyncMock) -> None:
    mock_retrieve_one.return_value = HACKER_REVIEWER_IDENTITY

    res = reviewer_client.post(
        "/groups/preview", json={"type": "role", "role": "Hacker"}
    )

    assert res.status_code == 403


@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_group_preview_counts(
    mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock
) -> None:
    mock_retrieve_one.return_value = DIRECTOR_IDENTITY
    mock_retrieve.return_value = [
        {"_id": "edu.uci.petr", "first_name": "Peter", "last_name": "Anteater"},
        {"_id": "edu.uci.zot"},
    ]

    res = director_client.post(
        "/groups/preview",
        json={"type": "role", "role": "Hacker", "statuses": ["ACCEPTED"]},
    )

    assert res.status_code == 200
    data = res.json()
    assert data["count"] == 2
    assert data["label"] == "All Hackers with status Accepted"
    assert data["people"] == [
        {"name": "Peter Anteater", "email": "petr@uci.edu"},
        {"name": "", "email": "zot@uci.edu"},
    ]


@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_group_preview_rejects_bad_filters(
    mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock
) -> None:
    mock_retrieve_one.return_value = DIRECTOR_IDENTITY

    res = director_client.post(
        "/groups/preview",
        json={"type": "role", "role": "Judge", "statuses": ["ACCEPTED"]},
    )

    assert res.status_code == 422
    mock_retrieve.assert_not_called()


@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_roles_excludes_applicant(mock_retrieve_one: AsyncMock) -> None:
    mock_retrieve_one.return_value = DIRECTOR_IDENTITY

    res = director_client.get("/roles")

    assert res.status_code == 200
    roles = {item["role"]: item["is_applicant"] for item in res.json()}
    assert "Applicant" not in roles
    assert roles["Hacker"] is True
    assert roles["Director"] is False


@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_filters_lists_statuses_and_decisions(mock_retrieve_one: AsyncMock) -> None:
    mock_retrieve_one.return_value = DIRECTOR_IDENTITY

    res = director_client.get("/filters")

    assert res.status_code == 200
    data = res.json()
    assert "ACCEPTED" in data["statuses"]
    assert data["decisions"] == ["ACCEPTED", "WAITLISTED", "REJECTED", "VOIDED"]


PREVIEW_BODY = (
    '<p>Hi <span data-field="first_name">First name</span>,</p>' "<p>See you there.</p>"
)


def preview_payload(**overrides: object) -> dict[str, object]:
    payload: dict[str, object] = {
        "subject_html": "Hello",
        "body_html": PREVIEW_BODY,
        "recipients": {"to": [{"type": "role", "role": "Hacker"}]},
    }
    payload.update(overrides)
    return payload


@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_preview_totals_and_blanks(
    mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock
) -> None:
    mock_retrieve_one.return_value = DIRECTOR_IDENTITY
    mock_retrieve.return_value = [
        {"_id": "edu.uci.petr", "first_name": "Peter", "last_name": "Anteater"},
        {"_id": "edu.uci.zot"},
    ]

    res = director_client.post("/preview", json=preview_payload())

    assert res.status_code == 200
    data = res.json()
    assert data["total"] == 2
    assert data["blank_fields"] == {"first_name": 1}
    assert data["cc"] == []
    assert data["bcc"] == []


@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_preview_sample_for_chosen_email(
    mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock
) -> None:
    mock_retrieve_one.return_value = DIRECTOR_IDENTITY
    mock_retrieve.return_value = [
        {"_id": "edu.uci.petr", "first_name": "Peter"},
        {"_id": "edu.uci.zot", "first_name": "Zot"},
    ]

    res = director_client.post(
        "/preview", json=preview_payload(preview_email="ZOT@uci.edu")
    )

    sample = res.json()["sample"]
    assert sample["to"] == "zot@uci.edu"
    assert sample["subject"] == "Hello"
    assert "Hi Zot," in sample["html"]

    res = director_client.post("/preview", json=preview_payload())
    assert res.json()["sample"]["to"] == "petr@uci.edu"


@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_preview_no_recipients(
    mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock
) -> None:
    mock_retrieve_one.return_value = DIRECTOR_IDENTITY
    mock_retrieve.return_value = []

    res = director_client.post("/preview", json=preview_payload())

    assert res.status_code == 200
    data = res.json()
    assert data["total"] == 0
    assert data["sample"] is None
    assert data["blank_fields"] == {}


@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_preview_appends_signature_unless_turned_off(
    mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock
) -> None:
    mock_retrieve_one.return_value = DIRECTOR_IDENTITY
    mock_retrieve.return_value = [{"_id": "edu.uci.petr", "first_name": "Peter"}]

    html = director_client.post("/preview", json=preview_payload()).json()["sample"][
        "html"
    ]
    assert html.endswith(email_signature.signature_html())

    res = director_client.post(
        "/preview", json=preview_payload(include_signature=False)
    )
    assert email_signature.signature_html() not in res.json()["sample"]["html"]


@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_signature_follows_hackathon(mock_retrieve_one: AsyncMock) -> None:
    mock_retrieve_one.return_value = DIRECTOR_IDENTITY

    res = director_client.get("/signature")
    irvine = email_signature.SIGNATURES[HackathonName.IRVINEHACKS]
    assert res.json() == {"lines": irvine}

    token = hackathon_name_ctx.set(HackathonName.ZOTHACKS)
    try:
        zot = email_signature.SIGNATURES[HackathonName.ZOTHACKS]
        assert email_signature.signature_lines() == zot
    finally:
        hackathon_name_ctx.reset(token)
