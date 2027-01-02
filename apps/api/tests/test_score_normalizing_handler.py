from unittest.mock import AsyncMock, patch

from pymongo import UpdateOne

from admin import score_normalizing_handler
from services.mongodb_handler import Collection


def test_get_reviewer_stats() -> None:
    applications = [
        {
            "application_data": {
                "review_breakdown": {
                    "bob": {"frq_curiosity": 10, "frq_teamwork": 10, "resume": 100}
                }
            }
        },
        {
            "application_data": {
                "review_breakdown": {
                    "bob": {
                        "frq_curiosity": 10,
                        "frq_teamwork": 10,
                        "hackathon_experience": 100,
                    }
                }
            }
        },
    ]

    stats = score_normalizing_handler.get_reviewer_stats(applications)

    # Score for each app is normalized against submitted scoring fields only:
    # ((10/20)*0.20 + (10/20)*0.25) / (0.20 + 0.25) * 100 = 50.0
    assert stats["bob"]["mean"] == 50.0
    assert stats["bob"]["std"] == 1.0  # Only one distinct score value


def test_get_normalized_scores_for_hacker_applicants() -> None:
    all_apps = [
        {
            "_id": "app1",
            "application_data": {
                "review_breakdown": {
                    "bob": {"frq_curiosity": 20, "resume": 99},  # exclude resume
                }
            },
        }
    ]

    stats = {"bob": {"mean": 5.0, "std": 5.0}}
    normalized = score_normalizing_handler.get_normalized_scores_for_hacker_applicants(
        all_apps, stats
    )

    # Weighted score for app1: ((20/20)*0.20) / 0.20 * 100 = 100.0
    # z = (100.0 - 5.0) / 5.0 = 95.0 / 5.0 = 19.0
    assert normalized["app1"]["bob"] == 19.0


def test_get_normalized_scores_for_zothacks_hacker_applicants() -> None:
    all_apps = [
        {
            "_id": "app1",
            "application_data": {
                "review_breakdown": {
                    "bob": {
                        "resume": 8,
                        "collaboration_saq": 7,
                        "tech_inspiration_saq": 9,
                        "uci_gift_saq": 6,
                        "drawing_response": 8,
                        "peter_thought_process_saq": 7,
                        "hackathon_experience": 10,
                    },
                }
            },
        }
    ]

    stats = {"bob": {"mean": 30.0, "std": 5.0}}
    normalized = score_normalizing_handler.get_normalized_scores_for_hacker_applicants(
        all_apps, stats
    )

    # ZotHacks uses the submitted total score and excludes drawing_response:
    # 8 + 7 + 9 + 6 + 7 + 10 = 47; z = (47 - 30) / 5 = 3.4.
    assert normalized["app1"]["bob"] == 3.4


@patch("services.mongodb_handler.retrieve", autospec=True)
async def test_get_all_hacker_apps(mock_retrieve: AsyncMock) -> None:
    mock_retrieve.return_value = []

    await score_normalizing_handler.get_all_hacker_apps([])

    mock_retrieve.assert_awaited_once()  # hit DB


@patch("services.mongodb_handler.bulk_update", autospec=True)
async def test_update_hacker_applicants_in_collection(
    mock_bulk_update: AsyncMock,
) -> None:
    normalized_scores = {"app1": {"bob": 1.2}}

    expected_operations = [
        UpdateOne(
            {"_id": app_id}, {"$set": {"application_data.normalized_scores": scores}}
        )
        for app_id, scores in normalized_scores.items()
    ]

    updated_count = (
        await score_normalizing_handler.update_hacker_applicants_in_collection(
            normalized_scores
        )
    )

    mock_bulk_update.assert_awaited_once_with(Collection.USERS, expected_operations)
    assert updated_count == 1


@patch("services.mongodb_handler.bulk_update", autospec=True)
async def test_update_hacker_applicants_in_collection_skips_empty_updates(
    mock_bulk_update: AsyncMock,
) -> None:
    updated_count = (
        await score_normalizing_handler.update_hacker_applicants_in_collection({})
    )

    mock_bulk_update.assert_not_awaited()
    assert updated_count == 0


@patch("services.mongodb_handler.retrieve_one", autospec=True)
@patch.object(
    score_normalizing_handler,
    "update_hacker_applicants_in_collection",
    new_callable=AsyncMock,
)
@patch.object(score_normalizing_handler, "get_all_hacker_apps", new_callable=AsyncMock)
async def test_add_normalized_scores_to_all_hacker_applicants(
    mock_get_all: AsyncMock,
    mock_update: AsyncMock,
    mock_retrieve_one: AsyncMock,
) -> None:
    mock_retrieve_one.return_value = None  # No excluded UIDs settings doc
    mock_update.return_value = 1
    mock_get_all.return_value = [
        {
            "_id": "app1",
            "application_data": {"review_breakdown": {"bob": {"frq_curiosity": 20}}},
        }
    ]

    result = (
        await score_normalizing_handler.add_normalized_scores_to_all_hacker_applicants()
    )

    mock_get_all.assert_awaited_once_with([])

    expected_normalized_scores = {"app1": {"bob": 0.0}}
    mock_update.assert_awaited_once_with(expected_normalized_scores)
    assert result == {
        "matched_applicants": 1,
        "normalized_applicants": 1,
        "updated_applicants": mock_update.return_value,
    }
