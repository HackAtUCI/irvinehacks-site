from datetime import datetime
from typing import Iterator
from unittest.mock import AsyncMock, patch

import pytest
from fastapi import FastAPI
from pymongo.errors import DuplicateKeyError

from admin import email_library, email_rendering, starter_templates
from auth.user_identity import NativeUser, UserTestClient
from models.email_compose import AddressItem, NotAppliedGroup, RoleGroup
from models.user_record import Role
from routers import compose_library
from services.mongodb_handler import Collection
from utils.hackathon_context import HackathonName, hackathon_name_ctx

USER_DIRECTOR = NativeUser(
    ucinetid="dir",
    display_name="Dir",
    email="dir@uci.edu",
    affiliations=["student"],
)
DIRECTOR_IDENTITY = {"_id": "edu.uci.dir", "roles": [Role.ORGANIZER, Role.DIRECTOR]}

app = FastAPI()
app.include_router(compose_library.router)
director_client = UserTestClient(USER_DIRECTOR, app)

STARTERS = starter_templates.STARTERS


@pytest.fixture
def irvinehacks() -> Iterator[None]:
    token = hackathon_name_ctx.set(HackathonName.IRVINEHACKS)
    try:
        yield
    finally:
        hackathon_name_ctx.reset(token)


def role_group(template_id: str) -> RoleGroup:
    item = STARTERS[template_id].recipients.to[0]
    assert isinstance(item, RoleGroup)
    return item


def test_sixteen_starters() -> None:
    assert len(STARTERS) == 16
    assert len({starter.name for starter in STARTERS.values()}) == 16


def test_decision_templates_are_starters() -> None:
    assert email_library.DECISION_TEMPLATE_IDS <= set(STARTERS)


def test_starters_are_clean() -> None:
    for template_id, starter in STARTERS.items():
        for html in (starter.subject_html, starter.body_html):
            assert email_rendering.sanitize_html(html) == html, template_id
        assert "{" not in starter.body_html, template_id
        assert "egards" not in starter.body_html, template_id
        assert "<h2" not in starter.body_html, template_id
        assert "style=" not in starter.body_html, template_id
        assert not email_library.is_blank(starter), template_id
        assert starter.include_signature is True


def test_starters_are_for_this_irvinehacks() -> None:
    for template_id, starter in STARTERS.items():
        text = f"{starter.subject_html} {starter.body_html}"
        assert "IrvineHacks" in text, template_id
        assert "zothacks" not in text.lower(), template_id
        assert "2026" not in text, template_id


def test_starter_audiences() -> None:
    rsvp = role_group("starter-rsvp-reminder")
    assert rsvp.model_dump(mode="json") == {
        "type": "role",
        "role": "Hacker",
        "statuses": ["ACCEPTED", "WAIVER_SIGNED"],
        "decisions": ["ACCEPTED"],
    }
    assert STARTERS["starter-apply-reminder"].recipients.to == [
        NotAppliedGroup(type="not_applied")
    ]
    assert role_group("starter-logistics-mentors").model_dump(mode="json") == {
        "type": "role",
        "role": "Mentor",
        "statuses": ["ATTENDING"],
        "decisions": [],
    }
    assert role_group("starter-logistics-waitlist").statuses == ["WAITLISTED"]
    assert role_group("starter-moved-to-waitlist").decisions == ["ACCEPTED"]
    assert role_group("starter-moved-to-waitlist").statuses == ["WAITLISTED"]
    assert role_group("starter-waitlist-volunteers").role == Role.VOLUNTEER
    assert role_group("starter-rejection-hackers").decisions == ["REJECTED"]


DECISIONS = {
    "acceptance": "ACCEPTED",
    "waitlist": "WAITLISTED",
    "rejection": "REJECTED",
}
PLURAL_ROLES = {
    "hackers": Role.HACKER,
    "mentors": Role.MENTOR,
    "volunteers": Role.VOLUNTEER,
}


def test_decision_starters_match_their_decision() -> None:
    for kind, decision in DECISIONS.items():
        for plural, role in PLURAL_ROLES.items():
            template_id = f"starter-{kind}-{plural}"
            group = role_group(template_id)
            assert group.role == role, template_id
            assert group.decisions == [decision], template_id
            assert group.statuses == [], template_id
            assert len(STARTERS[template_id].recipients.to) == 1


def test_only_logistics_starters_have_a_message() -> None:
    for template_id, starter in STARTERS.items():
        assert starter.subject_html, template_id
        is_logistics = template_id.startswith("starter-logistics-")
        assert bool(starter.body_html) is is_logistics, template_id


def test_starters_only_address_groups() -> None:
    for starter in STARTERS.values():
        assert starter.recipients.cc == []
        assert starter.recipients.bcc == []
        assert not any(isinstance(i, AddressItem) for i in starter.recipients.to)


@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_first_list_inserts_starters_for_irvinehacks(
    mock_retrieve_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
    mock_update_one: AsyncMock,
    irvinehacks: None,
) -> None:
    mock_retrieve_one.return_value = None

    await starter_templates.ensure_starters()

    assert mock_raw_update_one.await_count == 16
    ids = set()
    for call in mock_raw_update_one.await_args_list:
        collection, query, update = call.args
        assert collection == Collection.EMAIL_TEMPLATES
        assert call.kwargs == {"upsert": True}
        ids.add(query["_id"])
        doc = update["$setOnInsert"]
        assert set(update) == {"$setOnInsert"}
        starter = STARTERS[query["_id"]]
        assert doc == {
            "name": starter.name,
            "subject_html": starter.subject_html,
            "body_html": starter.body_html,
            "recipients": starter.recipients.model_dump(mode="json"),
            "include_signature": True,
            "created_by": None,
            "created_at": doc["created_at"],
            "updated_by": None,
            "updated_at": doc["created_at"],
        }
        assert isinstance(doc["created_at"], datetime)
    assert ids == set(STARTERS)

    mock_update_one.assert_awaited_once()
    assert mock_update_one.await_args is not None
    collection, query, marker = mock_update_one.await_args.args
    assert collection == Collection.SETTINGS
    assert query == {"_id": "email_starter_templates"}
    assert "seeded_at" in marker
    assert mock_update_one.await_args.kwargs == {"upsert": True}


@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_deleted_starter_stays_deleted(
    mock_retrieve_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
    mock_update_one: AsyncMock,
    irvinehacks: None,
) -> None:
    mock_retrieve_one.return_value = {"_id": "email_starter_templates"}

    await starter_templates.ensure_starters()

    mock_retrieve_one.assert_awaited_once()
    assert mock_retrieve_one.await_args is not None
    assert mock_retrieve_one.await_args.args[:2] == (
        Collection.SETTINGS,
        {"_id": "email_starter_templates"},
    )
    mock_raw_update_one.assert_not_called()
    mock_update_one.assert_not_called()


@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_no_starters_for_zothacks(
    mock_retrieve_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
    mock_update_one: AsyncMock,
) -> None:
    token = hackathon_name_ctx.set(HackathonName.ZOTHACKS)
    try:
        await starter_templates.ensure_starters()
    finally:
        hackathon_name_ctx.reset(token)

    mock_retrieve_one.assert_not_called()
    mock_raw_update_one.assert_not_called()
    mock_update_one.assert_not_called()


@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_duplicate_key_counts_as_inserted(
    mock_retrieve_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
    mock_update_one: AsyncMock,
    irvinehacks: None,
) -> None:
    mock_retrieve_one.return_value = None
    mock_raw_update_one.side_effect = DuplicateKeyError("duplicate")

    await starter_templates.ensure_starters()

    assert mock_raw_update_one.await_count == 16
    mock_update_one.assert_awaited_once()


@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_interrupted_run_leaves_no_marker(
    mock_retrieve_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
    mock_update_one: AsyncMock,
    irvinehacks: None,
) -> None:
    mock_retrieve_one.return_value = None
    mock_raw_update_one.side_effect = RuntimeError("database went away")

    with pytest.raises(RuntimeError):
        await starter_templates.ensure_starters()

    mock_update_one.assert_not_called()


@patch("services.mongodb_handler.retrieve", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
@patch("admin.starter_templates.ensure_starters", autospec=True)
def test_listing_ensures_starters_first(
    mock_ensure: AsyncMock, mock_retrieve_one: AsyncMock, mock_retrieve: AsyncMock
) -> None:
    calls: list[str] = []
    mock_ensure.side_effect = lambda: calls.append("ensure")

    async def fake_retrieve(*args: object, **kwargs: object) -> list[object]:
        calls.append("retrieve")
        return []

    mock_retrieve_one.return_value = DIRECTOR_IDENTITY
    mock_retrieve.side_effect = fake_retrieve

    res = director_client.get("/templates")

    assert res.status_code == 200
    assert calls == ["ensure", "retrieve"]
