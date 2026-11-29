from unittest.mock import AsyncMock, patch

from fastapi import FastAPI

from auth.user_identity import NativeUser, UserTestClient
from models.user_record import Role
from routers import compose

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
