from unittest.mock import AsyncMock, patch

import pytest
from pydantic import ValidationError

from admin import recipient_resolver
from models.ApplicationData import Decision
from models.email_compose import (
    AddressItem,
    NotAppliedGroup,
    Person,
    RecipientSpec,
    RoleGroup,
)
from models.user_record import Role, Status
from services.mongodb_handler import Collection


def test_group_query_role_status_decision() -> None:
    group = RoleGroup(
        type="role",
        role=Role.HACKER,
        statuses=[Status.ACCEPTED, Status.WAIVER_SIGNED],
        decisions=[Decision.ACCEPTED],
    )
    assert recipient_resolver.group_query(group) == {
        "roles": Role.HACKER,
        "status": {"$in": [Status.ACCEPTED, Status.WAIVER_SIGNED]},
        "decision": {"$in": [Decision.ACCEPTED]},
    }


def test_group_query_omits_empty_filters() -> None:
    group = RoleGroup(type="role", role=Role.JUDGE)
    assert recipient_resolver.group_query(group) == {"roles": Role.JUDGE}


def test_not_applied_query() -> None:
    assert recipient_resolver.group_query(NotAppliedGroup(type="not_applied")) == {
        "last_login": {"$exists": True},
        "roles": {"$exists": False},
    }


def test_rejects_filters_on_non_applicant_role() -> None:
    with pytest.raises(ValidationError):
        RoleGroup(type="role", role=Role.JUDGE, statuses=[Status.ACCEPTED])
    with pytest.raises(ValidationError):
        RoleGroup(type="role", role=Role.JUDGE, decisions=[Decision.ACCEPTED])


def test_rejects_applicant_role() -> None:
    with pytest.raises(ValidationError):
        RoleGroup(type="role", role=Role.APPLICANT)


def test_group_label() -> None:
    full = RoleGroup(
        type="role",
        role=Role.HACKER,
        statuses=[Status.ACCEPTED, Status.WAIVER_SIGNED],
        decisions=[Decision.ACCEPTED],
    )
    assert (
        recipient_resolver.group_label(full)
        == "All Hackers with decision Accepted and status Accepted or Waiver Signed"
    )
    assert (
        recipient_resolver.group_label(RoleGroup(type="role", role=Role.JUDGE))
        == "All Judges"
    )
    assert (
        recipient_resolver.group_label(RoleGroup(type="role", role=Role.CHECKIN_LEAD))
        == "All Check-in Leads"
    )
    assert (
        recipient_resolver.group_label(NotAppliedGroup(type="not_applied"))
        == "Started but didn't apply"
    )


HACKER_GROUP = RoleGroup(type="role", role=Role.HACKER)
PETER = {
    "_id": "edu.uci.petr",
    "first_name": "Peter",
    "last_name": "A",
    "status": "ACCEPTED",
}
BOB = {"_id": "edu.uci.bob", "first_name": "Bob", "last_name": "B"}


@patch("services.mongodb_handler.retrieve", autospec=True)
async def test_resolve_group_builds_people(mock_retrieve: AsyncMock) -> None:
    mock_retrieve.return_value = [PETER]
    people = await recipient_resolver.resolve_group(HACKER_GROUP)
    assert people == [
        Person(
            email="petr@uci.edu",
            uid="edu.uci.petr",
            first_name="Peter",
            last_name="A",
            role="Hacker",
            status="ACCEPTED",
            decision=None,
        )
    ]
    mock_retrieve.assert_awaited_once()
    assert mock_retrieve.call_args.args[0] == Collection.USERS
    assert mock_retrieve.call_args.args[1] == {"roles": Role.HACKER}


@patch("services.mongodb_handler.retrieve_one", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
async def test_dedupes_case_and_whitespace(
    mock_retrieve: AsyncMock, mock_retrieve_one: AsyncMock
) -> None:
    mock_retrieve.return_value = [BOB]
    mock_retrieve_one.return_value = None
    spec = RecipientSpec(
        to=[AddressItem(type="address", email="Bob@UCI.edu"), HACKER_GROUP]
    )
    result = await recipient_resolver.resolve_recipients(spec)
    assert len(result.personalized) == 1
    person = result.personalized[0]
    assert person.email == "bob@uci.edu"
    assert person.first_name == "Bob"
    assert person.role == "Hacker"
    assert result.cc == [] and result.bcc == []


@patch("services.mongodb_handler.retrieve_one", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
async def test_typed_to_address_looks_up_user(
    mock_retrieve: AsyncMock, mock_retrieve_one: AsyncMock
) -> None:
    mock_retrieve_one.return_value = {
        "_id": "com.example.zed",
        "first_name": "Zed",
        "roles": [Role.JUDGE, Role.MENTOR],
    }
    spec = RecipientSpec(to=[AddressItem(type="address", email="zed@example.com")])
    result = await recipient_resolver.resolve_recipients(spec)
    mock_retrieve_one.assert_awaited_once()
    assert mock_retrieve_one.call_args.args[:2] == (
        Collection.USERS,
        {"_id": "com.example.zed"},
    )
    assert result.personalized == [
        Person(
            email="zed@example.com",
            uid="com.example.zed",
            first_name="Zed",
            role="Mentor",
        )
    ]

    mock_retrieve_one.return_value = None
    result = await recipient_resolver.resolve_recipients(spec)
    assert result.personalized == [Person(email="zed@example.com")]


@patch("services.mongodb_handler.retrieve_one", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
async def test_typed_uci_address_uses_native_uid(
    mock_retrieve: AsyncMock, mock_retrieve_one: AsyncMock
) -> None:
    mock_retrieve_one.return_value = PETER
    spec = RecipientSpec(to=[AddressItem(type="address", email="petr@uci.edu")])
    result = await recipient_resolver.resolve_recipients(spec)
    assert mock_retrieve_one.call_args.args[1] == {"_id": "edu.uci.petr"}
    assert result.personalized[0].first_name == "Peter"


@patch("services.mongodb_handler.retrieve_one", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
async def test_cc_address_in_group_gets_personalized_only(
    mock_retrieve: AsyncMock, mock_retrieve_one: AsyncMock
) -> None:
    mock_retrieve.return_value = [BOB]
    mock_retrieve_one.return_value = None
    spec = RecipientSpec(
        to=[HACKER_GROUP],
        cc=[
            AddressItem(type="address", email="bob@uci.edu"),
            AddressItem(type="address", email="carol@example.com"),
        ],
    )
    result = await recipient_resolver.resolve_recipients(spec)
    assert [p.email for p in result.personalized] == ["bob@uci.edu"]
    assert result.cc == ["carol@example.com"]


@patch("services.mongodb_handler.retrieve_one", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
async def test_groups_in_cc_bcc_are_personalized(
    mock_retrieve: AsyncMock, mock_retrieve_one: AsyncMock
) -> None:
    mock_retrieve.return_value = [BOB]
    spec = RecipientSpec(bcc=[HACKER_GROUP])
    result = await recipient_resolver.resolve_recipients(spec)
    assert [p.email for p in result.personalized] == ["bob@uci.edu"]
    assert result.bcc == []
    mock_retrieve_one.assert_not_awaited()


@patch("services.mongodb_handler.retrieve_one", autospec=True)
@patch("services.mongodb_handler.retrieve", autospec=True)
async def test_typed_address_is_normalized_before_lookup(
    mock_retrieve: AsyncMock, mock_retrieve_one: AsyncMock
) -> None:
    mock_retrieve_one.return_value = BOB
    spec = RecipientSpec(to=[AddressItem(type="address", email="Bob@UCI.edu")])
    result = await recipient_resolver.resolve_recipients(spec)
    assert mock_retrieve_one.call_args.args[1] == {"_id": "edu.uci.bob"}
    assert result.personalized[0].first_name == "Bob"
