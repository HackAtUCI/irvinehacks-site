"""Tests for admin.participant_manager (event/subevent check-in, etc.)."""

from datetime import datetime, timezone
from unittest.mock import ANY, AsyncMock, patch

import pytest

from admin.participant_manager import (
    AlreadyCheckedInError,
    add_participant_to_queue,
    check_in_participant,
    confirm_attendance_outside_participants,
    get_attending_and_late_hackers,
    get_participants,
    PARTICIPANT_FIELDS,
    subevent_checkin,
)
from auth.user_identity import NativeUser
from models.ApplicationData import Decision
from models.user_record import Role, Status
from services.mongodb_handler import Collection

USER_ASSOCIATE = NativeUser(
    ucinetid="associate",
    display_name="Associate",
    email="associate@uci.edu",
    affiliations=["student"],
)

USER_DIRECTOR = NativeUser(
    ucinetid="director",
    display_name="Director",
    email="director@uci.edu",
    affiliations=["student"],
)


# ---- subevent_checkin ----
@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_subevent_checkin_success(
    mock_retrieve_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
) -> None:
    """
    Subevent check-in succeeds for a hacker when event
    exists and UID not already checked in.
    """
    event_id = "event1"
    uid = "user1"
    user_doc = {"_id": uid, "roles": [Role.HACKER]}
    event_doc = {"_id": event_id, "checkins": {}}

    mock_retrieve_one.side_effect = [user_doc, event_doc]
    mock_raw_update_one.return_value = True

    await subevent_checkin(event_id, uid, USER_ASSOCIATE)

    assert mock_retrieve_one.await_count == 2
    mock_retrieve_one.assert_any_await(
        Collection.USERS, {"_id": uid, "roles": {"$exists": True}}, ["roles"]
    )
    mock_retrieve_one.assert_any_await(
        Collection.EVENTS, {"_id": event_id}, ["checkins"]
    )
    mock_raw_update_one.assert_awaited_once()
    call_args = mock_raw_update_one.call_args
    assert call_args[0][0] == Collection.EVENTS
    assert call_args[0][1] == {"_id": event_id}
    assert "$set" in call_args[0][2]
    assert "checkins" in call_args[0][2]["$set"]
    assert call_args[0][2]["$set"]["checkins"].get(uid) is not None


@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_subevent_checkin_only_hackers(mock_retrieve_one: AsyncMock) -> None:
    """Subevent check-in rejects non-hackers (e.g. mentor, volunteer)."""
    mock_retrieve_one.return_value = {"_id": "mentor1", "roles": [Role.MENTOR]}
    with pytest.raises(ValueError, match="only for hackers"):
        await subevent_checkin("event1", "mentor1", USER_ASSOCIATE)

    mock_retrieve_one.return_value = {"_id": "vol1", "roles": [Role.VOLUNTEER]}
    with pytest.raises(ValueError, match="only for hackers"):
        await subevent_checkin("event1", "vol1", USER_ASSOCIATE)


@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_subevent_checkin_user_not_found(mock_retrieve_one: AsyncMock) -> None:
    """Subevent check-in raises when user has no application record."""
    mock_retrieve_one.return_value = None
    with pytest.raises(ValueError, match="No application record found"):
        await subevent_checkin("event1", "unknown", USER_ASSOCIATE)


@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_subevent_checkin_event_not_found(mock_retrieve_one: AsyncMock) -> None:
    """Subevent check-in raises when event does not exist."""
    mock_retrieve_one.side_effect = [
        {"_id": "user1", "roles": [Role.HACKER]},
        None,
    ]
    with pytest.raises(RuntimeError, match="Event event1 not found"):
        await subevent_checkin("event1", "user1", USER_ASSOCIATE)


@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_subevent_checkin_already_checked_in(
    mock_retrieve_one: AsyncMock,
) -> None:
    """Subevent check-in raises AlreadyCheckedInError when UID already in checkins."""
    mock_retrieve_one.side_effect = [
        {"_id": "user1", "roles": [Role.HACKER]},
        {"_id": "event1", "checkins": {"user1": "2025-01-01T00:00:00Z"}},
    ]
    with pytest.raises(AlreadyCheckedInError, match="already checked in"):
        await subevent_checkin("event1", "user1", USER_ASSOCIATE)


# ---- get_participants ----
@patch("services.mongodb_handler.retrieve", autospec=True)
async def test_get_participants(mock_retrieve: AsyncMock) -> None:
    """get_participants returns list of Participant from DB query."""
    mock_retrieve.return_value = [
        {
            "_id": "user1",
            "first_name": "First1",
            "last_name": "Last1",
            "roles": [Role.HACKER],
            "status": Status.CONFIRMED,
            "decision": Decision.ACCEPTED,
            "checkins": [],
            "badge_number": "123",
        },
        {
            "_id": "user2",
            "first_name": "First2",
            "last_name": "Last2",
            "roles": [Role.SPONSOR],
            "status": Status.REVIEWED,
            "decision": None,
            "checkins": [],
            "badge_number": None,
        },
    ]

    participants = await get_participants()

    assert len(participants) == 2
    assert participants[0].uid == "user1"
    assert participants[0].status == Status.CONFIRMED
    assert participants[1].uid == "user2"
    assert participants[1].roles == (Role.SPONSOR,)
    mock_retrieve.assert_awaited_once_with(
        Collection.USERS,
        ANY,
        PARTICIPANT_FIELDS,
    )
    assert mock_retrieve.await_args is not None
    query = mock_retrieve.await_args.args[1]
    assert all("decision" not in branch for branch in query["$or"])


# ---- check_in_participant ----
@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_check_in_participant_success(
    mock_retrieve_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
) -> None:
    """Check-in succeeds for confirmed user."""
    uid = "user123"
    mock_retrieve_one.return_value = {
        "status": Status.CONFIRMED,
        "is_waiver_signed": True,
    }
    mock_raw_update_one.return_value = True

    await check_in_participant(uid, USER_ASSOCIATE)

    mock_retrieve_one.assert_awaited_once_with(
        Collection.USERS,
        {"_id": uid, "roles": {"$exists": True}},
        ["status", "checkins", "is_waiver_signed"],
    )
    mock_raw_update_one.assert_awaited_once_with(
        Collection.USERS,
        {"_id": uid},
        {
            "$push": {"checkins": (ANY, USER_ASSOCIATE.uid)},
            "$set": {"status": Status.ATTENDING},
        },
    )


@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_check_in_participant_no_record(mock_retrieve_one: AsyncMock) -> None:
    """Check-in raises when no user record exists."""
    mock_retrieve_one.return_value = None
    with pytest.raises(ValueError, match="No application record found."):
        await check_in_participant("invalid_uid", USER_ASSOCIATE)


@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_check_in_participant_invalid_status(
    mock_retrieve_one: AsyncMock,
) -> None:
    """Check-in raises when user status is not CONFIRMED/ATTENDING."""
    mock_retrieve_one.return_value = {
        "status": Status.PENDING_REVIEW,
        "is_waiver_signed": True,
    }
    with pytest.raises(
        ValueError, match="User is PENDING_REVIEW and can not be checked in."
    ):
        await check_in_participant("user123", USER_ASSOCIATE)


@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_check_in_participant_unsigned_waiver_rejected(
    mock_retrieve_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
) -> None:
    """Check-in raises when user has not signed the waiver."""
    mock_retrieve_one.return_value = {
        "status": Status.CONFIRMED,
        "is_waiver_signed": False,
    }

    with pytest.raises(ValueError, match="has not signed the waiver"):
        await check_in_participant("user123", USER_ASSOCIATE)

    mock_raw_update_one.assert_not_awaited()


@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_check_in_participant_attending_from_previous_day_allowed(
    mock_retrieve_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
) -> None:
    """ATTENDING user can check in again on a later Pacific date."""
    uid = "user123"
    mock_retrieve_one.return_value = {
        "status": Status.ATTENDING,
        "is_waiver_signed": True,
        "checkins": [
            (datetime(2026, 9, 5, 6, 30, tzinfo=timezone.utc), USER_ASSOCIATE.uid)
        ],
    }
    mock_raw_update_one.return_value = True

    with patch(
        "admin.participant_manager.utc_now",
        return_value=datetime(2026, 9, 6, 7, 30, tzinfo=timezone.utc),
    ):
        await check_in_participant(uid, USER_ASSOCIATE)

    mock_raw_update_one.assert_awaited_once()


@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_check_in_participant_attending_same_pacific_day_rejected(
    mock_retrieve_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
) -> None:
    """ATTENDING user cannot check in twice on the same Pacific date."""
    uid = "user123"
    mock_retrieve_one.return_value = {
        "status": Status.ATTENDING,
        "is_waiver_signed": True,
        "checkins": [
            (datetime(2026, 9, 5, 8, 30, tzinfo=timezone.utc), USER_ASSOCIATE.uid)
        ],
    }

    with patch(
        "admin.participant_manager.utc_now",
        return_value=datetime(2026, 9, 6, 6, 30, tzinfo=timezone.utc),
    ):
        with pytest.raises(AlreadyCheckedInError, match="already checked in today"):
            await check_in_participant(uid, USER_ASSOCIATE)

    mock_raw_update_one.assert_not_awaited()


# ---- add_participant_to_queue ----
@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_add_participant_to_queue_success(
    mock_retrieve_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
) -> None:
    """Adding hacker with WAIVER_SIGNED to queue updates user and settings."""
    uid = "hacker1"
    mock_retrieve_one.return_value = {
        "status": Status.WAIVER_SIGNED,
        "roles": [Role.HACKER],
    }
    mock_raw_update_one.return_value = True

    await add_participant_to_queue(uid, USER_ASSOCIATE)

    assert mock_raw_update_one.await_count == 2
    mock_raw_update_one.assert_any_await(
        Collection.USERS, {"_id": uid}, {"$set": {"status": Status.QUEUED}}
    )
    mock_raw_update_one.assert_any_await(
        Collection.SETTINGS,
        {"_id": "queue"},
        {"$addToSet": {"users_queue": uid}},
        upsert=True,
    )


@patch("services.mongodb_handler.retrieve", autospec=True)
async def test_get_attending_and_late_hackers_counts_all_confirmed_and_attending(
    mock_retrieve: AsyncMock,
) -> None:
    """All ATTENDING and CONFIRMED hackers are counted regardless of arrival_time."""
    mock_retrieve.return_value = [
        {
            "_id": "user1",
            "first_name": "First1",
            "last_name": "Last1",
            "roles": [Role.HACKER],
            "status": Status.CONFIRMED,
            "decision": Decision.WAITLISTED,
            "checkins": [],
            "badge_number": None,
        },
        {
            "_id": "user2",
            "first_name": "First2",
            "last_name": "Last2",
            "roles": [Role.HACKER],
            "status": Status.ATTENDING,
            "decision": Decision.ACCEPTED,
            "checkins": [],
            "badge_number": None,
        },
    ]

    result = await get_attending_and_late_hackers()

    assert len(result) == 2
    mock_retrieve.assert_awaited_once_with(
        Collection.USERS,
        {
            "roles": Role.HACKER,
            "status": {"$in": [Status.ATTENDING, Status.CONFIRMED]},
        },
        PARTICIPANT_FIELDS,
    )


@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_add_participant_to_queue_not_hacker(
    mock_retrieve_one: AsyncMock,
) -> None:
    """Adding non-hacker to queue raises ValueError."""
    uid = "sponsor1"
    mock_retrieve_one.return_value = {
        "status": Status.WAIVER_SIGNED,
        "roles": [Role.SPONSOR],
    }
    with pytest.raises(ValueError, match=r"Applicant is a \[.*\], not a hacker."):
        await add_participant_to_queue(uid, USER_ASSOCIATE)


# ---- confirm_attendance_outside_participants ----
@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
async def test_confirm_attendance_outside_participants_success(
    mock_retrieve_one: AsyncMock,
    mock_update_one: AsyncMock,
) -> None:
    """Confirming outside participant updates status to ATTENDING."""
    uid = "sponsor1"
    mock_retrieve_one.return_value = {"status": Status.WAIVER_SIGNED}
    mock_update_one.return_value = True

    await confirm_attendance_outside_participants(uid, USER_DIRECTOR)

    mock_update_one.assert_awaited_once_with(
        Collection.USERS,
        {"_id": uid},
        {"status": Status.ATTENDING},
    )
