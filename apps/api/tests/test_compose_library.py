from datetime import datetime, timezone
from typing import Any, Optional
from unittest.mock import AsyncMock, patch

from fastapi import FastAPI

from auth.user_identity import NativeUser, UserTestClient
from models.user_record import Role
from routers import compose_library
from services.mongodb_handler import Collection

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
app.include_router(compose_library.router)

reviewer_client = UserTestClient(USER_REVIEWER, app)
director_client = UserTestClient(USER_DIRECTOR, app)

NOW = datetime(2026, 12, 1, tzinfo=timezone.utc)
ACCEPTED_HACKERS = {
    "type": "role",
    "role": "Hacker",
    "statuses": [],
    "decisions": ["ACCEPTED"],
}


def template_doc(
    template_id: str, name: str, recipients: Optional[dict[str, Any]] = None
) -> dict[str, Any]:
    return {
        "_id": template_id,
        "name": name,
        "subject_html": "Hello",
        "body_html": "<p>Hi</p>",
        "recipients": recipients or {"to": [], "cc": [], "bcc": []},
        "include_signature": True,
        "created_by": "edu.uci.other",
        "created_at": NOW,
        "updated_by": "edu.uci.other",
        "updated_at": NOW,
    }


def route_retrieve_one(template: Optional[dict[str, Any]] = None) -> "AsyncMock":
    """Answer the director check, and template lookups when `template` is given."""

    async def fake(collection: Collection, *args: object, **kwargs: object) -> Any:
        if collection == Collection.USERS:
            return DIRECTOR_IDENTITY
        return template

    return AsyncMock(side_effect=fake)


def route_retrieve(
    templates: list[dict[str, Any]], users: Optional[list[dict[str, Any]]] = None
) -> "AsyncMock":
    async def fake(collection: Collection, *args: object, **kwargs: object) -> Any:
        if collection == Collection.EMAIL_TEMPLATES:
            return templates
        return users or []

    return AsyncMock(side_effect=fake)


@patch("services.mongodb_handler.delete_one", autospec=True)
@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.insert", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_templates_require_director(
    mock_retrieve_one: AsyncMock,
    mock_retrieve: AsyncMock,
    mock_insert: AsyncMock,
    mock_update_one: AsyncMock,
    mock_delete_one: AsyncMock,
) -> None:
    mock_retrieve_one.return_value = HACKER_REVIEWER_IDENTITY
    body = {"name": "RSVP", "subject_html": "Hi"}

    assert reviewer_client.get("/templates").status_code == 403
    assert reviewer_client.post("/templates", json=body).status_code == 403
    assert reviewer_client.put("/templates/x", json=body).status_code == 403
    assert reviewer_client.delete("/templates/x").status_code == 403

    mock_retrieve.assert_not_called()
    mock_insert.assert_not_called()
    mock_update_one.assert_not_called()
    mock_delete_one.assert_not_called()


@patch("services.mongodb_handler.insert", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_create_template_sanitizes_and_trims(
    mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock, mock_insert: AsyncMock
) -> None:
    mock_retrieve_one.side_effect = route_retrieve_one().side_effect
    mock_retrieve.side_effect = route_retrieve([]).side_effect

    res = director_client.post(
        "/templates",
        json={
            "name": "  RSVP  ",
            "subject_html": "Reminder",
            "body_html": '<p onclick="x">Hi</p><script>x</script>',
        },
    )

    assert res.status_code == 201
    mock_insert.assert_awaited_once()
    assert mock_insert.await_args is not None
    collection, doc = mock_insert.await_args.args
    assert collection == Collection.EMAIL_TEMPLATES
    assert doc["name"] == "RSVP"
    assert doc["body_html"] == "<p>Hi</p>"
    assert doc["created_by"] == "edu.uci.dir"
    assert doc["updated_by"] == "edu.uci.dir"
    data = res.json()
    assert data["id"] == doc["_id"]
    assert data["name"] == "RSVP"
    assert data["body_html"] == "<p>Hi</p>"
    assert data["deletable"] is True
    assert data["people"] == 0


@patch("services.mongodb_handler.insert", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_create_template_keeps_group_as_rule(
    mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock, mock_insert: AsyncMock
) -> None:
    mock_retrieve_one.side_effect = route_retrieve_one().side_effect
    mock_retrieve.side_effect = route_retrieve(
        [], [{"_id": "edu.uci.petr"}, {"_id": "edu.uci.zot"}]
    ).side_effect

    res = director_client.post(
        "/templates",
        json={
            "name": "Accepted",
            "subject_html": "Hello",
            "recipients": {
                "to": [{"type": "role", "role": "Hacker", "decisions": ["ACCEPTED"]}]
            },
        },
    )

    assert res.status_code == 201
    assert mock_insert.await_args is not None
    doc = mock_insert.await_args.args[1]
    assert doc["recipients"]["to"][0] == {
        "type": "role",
        "role": "Hacker",
        "statuses": [],
        "decisions": ["ACCEPTED"],
    }
    assert "people" not in doc
    assert res.json()["people"] == 2


@patch("services.mongodb_handler.insert", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_create_template_name_taken(
    mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock, mock_insert: AsyncMock
) -> None:
    mock_retrieve_one.side_effect = route_retrieve_one().side_effect
    mock_retrieve.side_effect = route_retrieve([template_doc("t1", "rsvp")]).side_effect

    res = director_client.post(
        "/templates", json={"name": "RSVP", "subject_html": "Hello"}
    )

    assert res.status_code == 409
    assert res.json()["detail"] == (
        "A template with this name exists. Choose Replace to update it."
    )
    mock_insert.assert_not_called()


@patch("services.mongodb_handler.insert", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_create_template_rejects_blank(
    mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock, mock_insert: AsyncMock
) -> None:
    mock_retrieve_one.side_effect = route_retrieve_one().side_effect
    mock_retrieve.side_effect = route_retrieve([]).side_effect

    no_name = director_client.post(
        "/templates", json={"name": " ", "subject_html": "Hello"}
    )
    no_content = director_client.post(
        "/templates",
        json={"name": "Empty", "subject_html": "", "body_html": "<p></p>"},
    )

    assert no_name.status_code == 422
    assert no_content.status_code == 422
    assert no_content.json()["detail"] == "A template needs a subject or a body."
    mock_insert.assert_not_called()


@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_replace_template_keeps_name(
    mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock, mock_update_one: AsyncMock
) -> None:
    mock_retrieve_one.side_effect = route_retrieve_one(
        template_doc("t1", "RSVP")
    ).side_effect
    mock_retrieve.side_effect = route_retrieve([]).side_effect
    mock_update_one.return_value = True

    res = director_client.put(
        "/templates/t1",
        json={
            "name": "Ignored",
            "subject_html": "New subject",
            "body_html": "<p>New</p><script>x</script>",
        },
    )

    assert res.status_code == 200
    mock_update_one.assert_awaited_once()
    assert mock_update_one.await_args is not None
    collection, query, update = mock_update_one.await_args.args
    assert collection == Collection.EMAIL_TEMPLATES
    assert query == {"_id": "t1"}
    assert update["subject_html"] == "New subject"
    assert update["body_html"] == "<p>New</p>"
    assert update["updated_by"] == "edu.uci.dir"
    assert update["updated_at"] > NOW
    assert "name" not in update
    assert "created_by" not in update
    data = res.json()
    assert data["name"] == "RSVP"
    assert data["subject_html"] == "New subject"
    assert data["updated_by_name"] == "dir@uci.edu"


@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_replace_missing_template(
    mock_retrieve_one: AsyncMock, mock_update_one: AsyncMock
) -> None:
    mock_retrieve_one.side_effect = route_retrieve_one(None).side_effect

    res = director_client.put("/templates/nope", json={"subject_html": "Hello"})

    assert res.status_code == 404
    mock_update_one.assert_not_called()


@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_replace_template_deleted_meanwhile(
    mock_retrieve_one: AsyncMock, mock_update_one: AsyncMock
) -> None:
    mock_retrieve_one.side_effect = route_retrieve_one(
        template_doc("t1", "RSVP")
    ).side_effect
    mock_update_one.return_value = False

    res = director_client.put("/templates/t1", json={"subject_html": "Hello"})

    assert res.status_code == 404
    assert res.json()["detail"] == "That template no longer exists."


@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_replace_template_rejects_blank(
    mock_retrieve_one: AsyncMock, mock_update_one: AsyncMock
) -> None:
    mock_retrieve_one.side_effect = route_retrieve_one(
        template_doc("t1", "RSVP")
    ).side_effect

    res = director_client.put(
        "/templates/t1", json={"subject_html": "", "body_html": "<p></p>"}
    )

    assert res.status_code == 422
    assert res.json()["detail"] == "A template needs a subject or a body."
    mock_update_one.assert_not_called()


@patch("services.mongodb_handler.delete_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_delete_template(
    mock_retrieve_one: AsyncMock, mock_delete_one: AsyncMock
) -> None:
    mock_retrieve_one.return_value = DIRECTOR_IDENTITY
    mock_delete_one.return_value = True

    res = director_client.delete("/templates/t1")

    assert res.status_code == 204
    mock_delete_one.assert_awaited_once_with(Collection.EMAIL_TEMPLATES, {"_id": "t1"})


@patch("services.mongodb_handler.delete_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_delete_missing_template(
    mock_retrieve_one: AsyncMock, mock_delete_one: AsyncMock
) -> None:
    mock_retrieve_one.return_value = DIRECTOR_IDENTITY
    mock_delete_one.return_value = False

    res = director_client.delete("/templates/nope")

    assert res.status_code == 404


@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.delete_one", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_decision_template_cannot_be_deleted(
    mock_retrieve_one: AsyncMock,
    mock_retrieve: AsyncMock,
    mock_delete_one: AsyncMock,
    mock_update_one: AsyncMock,
) -> None:
    decision = template_doc("starter-waitlist-mentors", "Waitlist — Mentors")
    mock_retrieve_one.side_effect = route_retrieve_one(decision).side_effect
    mock_retrieve.side_effect = route_retrieve([decision]).side_effect
    mock_update_one.return_value = True

    deleted = director_client.delete("/templates/starter-waitlist-mentors")
    listed = director_client.get("/templates")
    replaced = director_client.put(
        "/templates/starter-waitlist-mentors", json={"subject_html": "Updated"}
    )

    assert deleted.status_code == 409
    assert "can't be deleted" in deleted.json()["detail"]
    mock_delete_one.assert_not_called()
    assert listed.json()[0]["deletable"] is False
    assert replaced.status_code == 200
    assert replaced.json()["deletable"] is False
    mock_update_one.assert_awaited_once()


@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
@patch("admin.starter_templates.ensure_starters", autospec=True)
def test_list_templates_counts_people_once_per_group(
    mock_ensure: AsyncMock, mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock
) -> None:
    mock_retrieve_one.side_effect = route_retrieve_one().side_effect
    group = {"to": [ACCEPTED_HACKERS], "cc": [], "bcc": []}
    mock_retrieve.side_effect = route_retrieve(
        [
            template_doc("t1", "beta", group),
            template_doc("t2", "Alpha", group),
            template_doc("t3", "Gamma"),
        ],
        [{"_id": "edu.uci.petr"}, {"_id": "edu.uci.zot"}],
    ).side_effect

    res = director_client.get("/templates")

    assert res.status_code == 200
    data = res.json()
    assert [t["name"] for t in data] == ["Alpha", "beta", "Gamma"]
    assert [t["people"] for t in data] == [2, 2, 0]
    user_queries = [
        call.args[1]
        for call in mock_retrieve.await_args_list
        if call.args[0] == Collection.USERS
    ]
    # One lookup for the editors' names, and one for the group
    assert user_queries[0] == {"_id": {"$in": ["edu.uci.other"]}}
    assert len(user_queries) == 2


@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
@patch("admin.starter_templates.ensure_starters", autospec=True)
def test_list_templates_names_last_editor(
    mock_ensure: AsyncMock, mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock
) -> None:
    """First name, else email, else nothing for a starter nobody has edited."""
    mock_retrieve_one.side_effect = route_retrieve_one().side_effect
    mock_retrieve.side_effect = route_retrieve(
        [
            {**template_doc("t1", "A"), "updated_by": "edu.uci.alex"},
            {**template_doc("t2", "B"), "updated_by": "edu.uci.noname"},
            {**template_doc("t3", "C"), "updated_by": None},
        ],
        [{"_id": "edu.uci.alex", "first_name": "Alex"}, {"_id": "edu.uci.noname"}],
    ).side_effect

    res = director_client.get("/templates")

    assert res.status_code == 200
    assert [t["updated_by_name"] for t in res.json()] == [
        "Alex",
        "noname@uci.edu",
        None,
    ]
