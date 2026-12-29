from datetime import datetime, timezone
from typing import Any
from unittest.mock import AsyncMock, Mock, patch

import bson
import pytest
from fastapi import FastAPI

from auth.user_identity import NativeUser, UserTestClient
from models.ApplicationData import ProcessedVolunteerApplication
from models.user_record import Applicant, Role, Status
from routers import user


TEST_DEADLINE = datetime(2027, 10, 1, 8, 0, 0, tzinfo=timezone.utc)
user.DEADLINE = TEST_DEADLINE

USER_EMAIL = "pkfire@uci.edu"
USER_PKFIRE = NativeUser(
    ucinetid="pkfire",
    display_name="pkfire",
    email=USER_EMAIL,
    affiliations=["pkfire"],
)

SAMPLE_APPLICATION = {
    "first_name": "pk",
    "last_name": "fire",
    "pronouns": ["adjectives"],
    "ethnicity": "Prefer not to answer",
    "is_18_older": "true",
    "is_first_hackathon": "Yes",
    "t_shirt_size": "L",
    "school": "UC Irvine",
    "education_level": "Fifth+ Year Undergraduate",
    "major": "Computer Science",
    "ih_reference": ["discord", "hack_uci_event"],
    "hack_uci_events": ["zothacks_2026"],
    "frq_volunteer": "",
    "frq_wish": "",
    "application_type": "Volunteer",
    "slurpee_cup_size": "small",
    "slurpee_flavor": "creativity",
    "slurpee_toppings": ["software"],
    "slurpee_straws": "1",
    "slurpee_name": "Volunteer Slurpee",
    "friday_availability": ["14", "15", "16", "17"],
    "saturday_availability": ["9", "10", "11", "12"],
    "sunday_availability": ["9", "10"],
    "volunteer_hours": "10",
    "volunteer_tasks": ["food_service"],
    "email": USER_EMAIL,
}

SAMPLE_SUBMISSION_TIME = datetime(2024, 1, 12, 8, 1, 21, tzinfo=timezone.utc)
SAMPLE_VERDICT_TIME = None

EXPECTED_APPLICATION_DATA = ProcessedVolunteerApplication(
    **SAMPLE_APPLICATION,  # type: ignore[arg-type]
    submission_time=SAMPLE_SUBMISSION_TIME,
    verdict_time=SAMPLE_VERDICT_TIME,
)


EXPECTED_USER = Applicant(
    uid="edu.uci.pkfire",
    first_name="pk",
    last_name="fire",
    roles=(Role.APPLICANT, Role.VOLUNTEER),
    application_data=EXPECTED_APPLICATION_DATA,
    status=Status.PENDING_REVIEW,
)

app = FastAPI()
app.include_router(user.router)

client = UserTestClient(USER_PKFIRE, app)


@patch("utils.email_handler.send_application_confirmation_email", autospec=True)
@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.update_one", autospec=True)
@patch("routers.user._is_past_deadline", autospec=True)
@patch("routers.user.datetime", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_volunteer_apply_successfully(
    mock_mongodb_handler_retrieve_one: AsyncMock,
    mock_datetime: Mock,
    mock_is_past_deadline: Mock,
    mock_mongodb_handler_update_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
    mock_send_application_confirmation_email: AsyncMock,
) -> None:
    mock_mongodb_handler_retrieve_one.return_value = None
    mock_datetime.now.return_value = SAMPLE_SUBMISSION_TIME
    mock_is_past_deadline.return_value = False

    res = client.post("/volunteer", data=SAMPLE_APPLICATION)
    assert res.status_code == 201

    mock_raw_update_one.assert_awaited_once()
    saved = str(mock_raw_update_one.await_args)
    for field in ("ethnicity", "hack_uci_events", "volunteer_hours", "frq_wish"):
        assert field in saved
    mock_send_application_confirmation_email.assert_awaited_once()


@patch("routers.user._is_past_deadline", autospec=True)
@patch("routers.user.datetime", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_volunteer_apply_with_invalid_availability_causes_422(
    mock_mongodb_handler_retrieve_one: AsyncMock,
    mock_datetime: Mock,
    mock_is_past_deadline: Mock,
) -> None:
    mock_datetime.now.return_value = SAMPLE_SUBMISSION_TIME
    mock_is_past_deadline.return_value = False
    mock_mongodb_handler_retrieve_one.return_value = None

    bad_application = SAMPLE_APPLICATION.copy()
    bad_application["friday_availability"] = ["24"]
    res = client.post("/volunteer", data=bad_application)

    assert res.status_code == 422


@pytest.mark.parametrize(
    "changes",
    [
        {"sunday_availability": ["9"]},
        {"sunday_availability": ["9", "9"]},
        {"volunteer_hours": "9"},
        {"volunteer_hours": "34"},
        {"volunteer_hours": "11"},
        {"volunteer_tasks": []},
        {"volunteer_tasks": ["napping"]},
        {"slurpee_straws": "2"},
        {"frq_wish": "wish " * 151},
    ],
)
@patch("routers.user._is_past_deadline", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_volunteer_apply_with_invalid_answers_causes_422(
    mock_mongodb_handler_retrieve_one: AsyncMock,
    mock_is_past_deadline: Mock,
    changes: dict[str, Any],
) -> None:
    mock_is_past_deadline.return_value = False
    mock_mongodb_handler_retrieve_one.return_value = None

    res = client.post("/volunteer", data={**SAMPLE_APPLICATION, **changes})

    assert res.status_code == 422


@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_volunteer_when_user_exists_causes_400(
    mock_mongodb_handler_retrieve_one: AsyncMock,
) -> None:
    mock_mongodb_handler_retrieve_one.return_value = {
        "_id": "edu.uci.pkfire",
        "roles": ["applicant"],
    }
    res = client.post("/volunteer", data=SAMPLE_APPLICATION)
    assert res.status_code == 400


@patch("utils.email_handler.send_application_confirmation_email", autospec=True)
@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_volunteer_apply_with_user_insert_issue_causes_500(
    mock_mongodb_handler_retrieve_one: AsyncMock,
    mock_mongodb_handler_update_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
    mock_send_application_confirmation_email: AsyncMock,
) -> None:
    mock_mongodb_handler_retrieve_one.return_value = None
    mock_raw_update_one.side_effect = RuntimeError
    res = client.post("/volunteer", data=SAMPLE_APPLICATION)

    assert res.status_code == 500
    mock_raw_update_one.assert_awaited_once()
    mock_send_application_confirmation_email.assert_not_called()


@patch("utils.email_handler.send_application_confirmation_email", autospec=True)
@patch("services.mongodb_handler.raw_update_one", autospec=True)
@patch("services.mongodb_handler.update_one", autospec=True)
@patch("services.mongodb_handler.retrieve_one", autospec=True)
def test_volunteer_apply_skips_confirmation_email_issue(
    mock_mongodb_handler_retrieve_one: AsyncMock,
    mock_mongodb_handler_update_one: AsyncMock,
    mock_raw_update_one: AsyncMock,
    mock_send_application_confirmation_email: AsyncMock,
) -> None:
    mock_mongodb_handler_retrieve_one.return_value = None
    mock_send_application_confirmation_email.side_effect = RuntimeError

    res = client.post("/volunteer", data=SAMPLE_APPLICATION)

    assert res.status_code == 201
    mock_raw_update_one.assert_awaited_once()
    mock_send_application_confirmation_email.assert_awaited_once()


def test_volunteer_application_from_before_2027_is_readable() -> None:
    stored = {
        "pronouns": ["they"],
        "is_18_older": True,
        "t_shirt_size": "M",
        "school": "UC Irvine",
        "education_level": "graduate",
        "major": "Informatics",
        "frq_volunteer": "I like helping",
        "frq_memory": "A memory",
        "frq_volunteer_allergy": "",
        "character_head_index": 0,
        "character_body_index": 0,
        "character_feet_index": 0,
        "character_companion_index": 0,
        "friday_availability": [7, 8],
        "email": USER_EMAIL,
        "submission_time": SAMPLE_SUBMISSION_TIME,
    }

    application = ProcessedVolunteerApplication.model_validate(stored)

    assert application.friday_availability == [7, 8]
    assert application.volunteer_hours is None
    assert application.slurpee_cup_size is None


def test_volunteer_application_data_is_bson_encodable() -> None:
    encoded = bson.encode(EXPECTED_APPLICATION_DATA.model_dump())
    assert len(encoded) == 830


@patch("services.mongodb_handler.retrieve_one", autospec=True)
@patch("routers.user._is_past_deadline", autospec=True)
def test_volunteer_past_deadline_causes_403(
    mock_is_past_deadline: Mock,
    mock_mongodb_handler_retrieve_one: AsyncMock,
) -> None:
    mock_is_past_deadline.return_value = True
    res = client.post("/volunteer", data=SAMPLE_APPLICATION)

    mock_mongodb_handler_retrieve_one.assert_not_called()
    assert res.status_code == 403
