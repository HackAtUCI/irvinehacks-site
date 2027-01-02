from datetime import datetime

from typing import Any, Optional

from admin import applicant_review_processor
from models.user_record import Role


def test_no_decision_from_no_reviews() -> None:
    """Test that a decision is None for an applicant with no reviews."""
    record = {
        "_id": "edu.uci.pham",
        "status": "PENDING_REVIEW",
        "application_data": {
            "reviews": [],
        },
    }

    applicant_review_processor.include_review_decision(record)
    assert record["decision"] is None


def test_can_include_decision_from_reviews() -> None:
    """Test that a decision can be provided for an applicant with reviews."""
    record = {
        "_id": "edu.uci.sydnee",
        "status": "REVIEWED",
        "application_data": {
            "reviews": [[datetime(2023, 1, 19), "edu.uci.alicia", 100]],
        },
    }

    applicant_review_processor.include_review_decision(record)
    assert record["decision"] == "ACCEPTED"


def test_can_include_reviewers_from_reviews() -> None:
    """Test that the number of reviewers are added to an applicant with reviews."""
    record: dict[str, Any] = {
        "_id": "edu.uci.sydnee",
        "status": "REVIEWED",
        "application_data": {
            "reviews": [
                [datetime(2023, 1, 19), "edu.uci.alicia", 100],
                [datetime(2023, 1, 19), "edu.uci.alicia2", 200],
            ]
        },
    }

    expected_reviewers = ["edu.uci.alicia", "edu.uci.alicia2"]

    applicant_review_processor._include_reviewers(record)
    assert record["reviewers"] == expected_reviewers


def test_can_include_avg_score_from_reviews() -> None:
    """Test that an applicant's average score are added to an applicant with reviews."""
    record: dict[str, Any] = {
        "_id": "edu.uci.sydnee",
        "status": "REVIEWED",
        "application_data": {
            "reviews": [
                [datetime(2023, 1, 19), "edu.uci.alicia", 10],
                [datetime(2023, 1, 19), "edu.uci.alicia2", 0],
                [datetime(2023, 1, 19), "edu.uci.alicia", 100],
                [datetime(2023, 1, 19), "edu.uci.alicia2", 200],
            ]
        },
    }

    applicant_review_processor._include_avg_score(record)
    assert record["avg_score"] == 150


def test_avg_score_with_global_field_scores_overqualified() -> None:
    """Test OVERQUALIFIED returned when global_field_scores has negative values."""
    record: dict[str, Any] = {
        "_id": "edu.uci.sydnee",
        "status": "REVIEWED",
        "application_data": {
            "reviews": [
                [datetime(2023, 1, 19), "edu.uci.alicia", 10],
                [datetime(2023, 1, 19), "edu.uci.alicia2", 0],
            ],
            "global_field_scores": {
                "resume": -1000,  # Overqualified (auto-reject)
                "hackathon_experience": 5,
            },
        },
    }

    applicant_review_processor._include_avg_score(record)
    assert record["avg_score"] == applicant_review_processor.OVERQUALIFIED


def test_avg_score_with_global_field_scores_positive() -> None:
    """Test normal logic used when global_field_scores has no negative values."""
    record: dict[str, Any] = {
        "_id": "edu.uci.sydnee",
        "status": "REVIEWED",
        "application_data": {
            "reviews": [
                [datetime(2023, 1, 19), "edu.uci.alicia", 10],
                [datetime(2023, 1, 19), "edu.uci.alicia2", 0],
            ],
            "global_field_scores": {
                "resume": 15,  # Positive score
                "hackathon_experience": 5,
            },
        },
    }

    applicant_review_processor._include_avg_score(record)
    assert record["avg_score"] == 5  # Normal average of 10 and 0


def test_avg_score_without_global_field_scores() -> None:
    """Test that avg_score works normally when global_field_scores is missing."""
    record: dict[str, Any] = {
        "_id": "edu.uci.sydnee",
        "status": "REVIEWED",
        "application_data": {
            "reviews": [
                [datetime(2023, 1, 19), "edu.uci.alicia", 10],
                [datetime(2023, 1, 19), "edu.uci.alicia2", 0],
            ],
        },
    }

    applicant_review_processor._include_avg_score(record)
    assert record["avg_score"] == 5  # Normal average of 10 and 0


def test_avg_score_with_empty_global_field_scores() -> None:
    """Test that avg_score works normally when global_field_scores is empty."""
    record: dict[str, Any] = {
        "_id": "edu.uci.sydnee",
        "status": "REVIEWED",
        "application_data": {
            "reviews": [
                [datetime(2023, 1, 19), "edu.uci.alicia", 10],
                [datetime(2023, 1, 19), "edu.uci.alicia2", 0],
            ],
            "global_field_scores": {},
        },
    }

    applicant_review_processor._include_avg_score(record)
    assert record["avg_score"] == 5  # Normal average of 10 and 0


def test_avg_score_no_reviewer() -> None:
    """Test that avg_score returns when there's only one reviewer."""
    record: dict[str, Any] = {
        "_id": "edu.uci.sydnee",
        "status": "REVIEWED",
        "application_data": {
            "reviews": [],
        },
    }

    applicant_review_processor._include_avg_score(record)
    assert record["avg_score"] == applicant_review_processor.NOT_FULLY_REVIEWED


def test_avg_score_only_one_reviewer() -> None:
    """Test that avg_score returns when there's only one reviewer."""
    record: dict[str, Any] = {
        "_id": "edu.uci.sydnee",
        "status": "REVIEWED",
        "application_data": {
            "reviews": [
                [datetime(2023, 1, 19), "edu.uci.alicia", 10],
            ],
        },
    }

    applicant_review_processor._include_avg_score(record)
    assert record["avg_score"] == 10


def test_avg_score_with_globals_and_breakdown_one_reviewer() -> None:
    """Test that avg_score_with_globals_and_breakdown calculates correctly
    with 1 reviewer.
    """
    record: dict[str, Any] = {
        "_id": "edu.uci.eric",
        "status": "REVIEWED",
        "application_data": {
            "review_breakdown": {
                "vishok": {
                    "frq_curiosity": 15,
                    "frq_teamwork": 16,
                    "frq_slurpee": 15,
                    "previous_experience": 1,
                    "has_socials": 1,
                },
            },
        },
    }

    applicant_review_processor._include_avg_score_with_global_and_breakdown(record)
    assert record["avg_score"] == 76.538


def test_avg_score_with_globals_and_breakdown_no_reviewers() -> None:
    """Test that avg_score_with_globals_and_breakdown returns NOT_FULLY_REVIEWED
    with 0 reviewers.
    """
    record: dict[str, Any] = {
        "_id": "edu.uci.eric",
        "status": "REVIEWED",
        "application_data": {
            "review_breakdown": {},
            "global_field_scores": {
                "hackathon_experience": 5,
            },
        },
    }

    applicant_review_processor._include_avg_score_with_global_and_breakdown(record)
    assert record["avg_score"] == applicant_review_processor.NOT_FULLY_REVIEWED


def test_volunteer_graduated_does_not_auto_decide() -> None:
    """Graduated rule only fires for hackers and mentors, not volunteers."""
    record: dict[str, Any] = {
        "_id": "edu.uci.vol",
        "status": "PENDING_REVIEW",
        "roles": [Role.APPLICANT, Role.VOLUNTEER],
        "application_data": {
            "is_18_older": True,
            "education_level": "graduate",
            "reviews": [],
        },
    }

    applicant_review_processor.include_review_decision(record)
    assert record["decision"] is None
    assert record["auto_decision_reason"] is None


def test_get_auto_decision_status_update_for_under_18() -> None:
    record: dict[str, Any] = {
        "_id": "edu.uci.minor",
        "status": "PENDING_REVIEW",
        "roles": [Role.APPLICANT, Role.HACKER],
        "application_data": {"is_18_older": False},
    }

    update = applicant_review_processor.get_auto_decision_status_update(record)
    assert update == {
        "status": "REVIEWED",
        "auto_decision_reason": applicant_review_processor.AUTO_REASON_UNDER_18,
    }


def test_get_auto_decision_status_update_skips_when_already_reviewed() -> None:
    record: dict[str, Any] = {
        "_id": "edu.uci.minor",
        "status": "REVIEWED",
        "roles": [Role.APPLICANT, Role.HACKER],
        "application_data": {"is_18_older": False},
    }

    assert applicant_review_processor.get_auto_decision_status_update(record) is None


def _hacker(
    uid: str, score: Optional[float] = None, **application_data: Any
) -> dict[str, Any]:
    data: dict[str, Any] = {"is_18_older": True, **application_data}
    if score is not None:
        data["normalized_scores"] = {"reviewer": score}
    return {
        "_id": uid,
        "roles": [Role.APPLICANT, Role.HACKER],
        "application_data": data,
    }


def _decisions(records: list[dict[str, Any]]) -> dict[str, Any]:
    return {record["_id"]: record.get("decision") for record in records}


def test_assign_decisions_ranks_by_normalized_score() -> None:
    records = [
        _hacker("edu.uci.c", 0.2),
        _hacker("edu.uci.a", 0.9),
        _hacker("edu.uci.b", 0.5),
        _hacker("edu.uci.d", -0.3),
    ]

    unranked = applicant_review_processor.assign_hacker_decisions_by_rank(
        records, accept_count=1, waitlist_count=2
    )

    assert unranked == 0
    assert _decisions(records) == {
        "edu.uci.a": "ACCEPTED",
        "edu.uci.b": "WAITLISTED",
        "edu.uci.c": "WAITLISTED",
        "edu.uci.d": "REJECTED",
    }


def test_assign_decisions_includes_extra_points_in_ranking() -> None:
    records = [
        _hacker("edu.uci.high", 0.5),
        _hacker("edu.uci.boosted", 0.1, extra_points=1.0),
    ]

    applicant_review_processor.assign_hacker_decisions_by_rank(
        records, accept_count=1, waitlist_count=0
    )

    assert _decisions(records) == {
        "edu.uci.boosted": "ACCEPTED",
        "edu.uci.high": "REJECTED",
    }


def test_assign_decisions_breaks_ties_by_id() -> None:
    records = [_hacker("edu.uci.b", 0.5), _hacker("edu.uci.a", 0.5)]

    applicant_review_processor.assign_hacker_decisions_by_rank(
        records, accept_count=1, waitlist_count=0
    )

    assert _decisions(records) == {
        "edu.uci.a": "ACCEPTED",
        "edu.uci.b": "REJECTED",
    }


def test_assign_decisions_with_counts_larger_than_pool() -> None:
    records = [_hacker("edu.uci.a", 0.5), _hacker("edu.uci.b", 0.1)]

    applicant_review_processor.assign_hacker_decisions_by_rank(
        records, accept_count=10, waitlist_count=10
    )

    assert set(_decisions(records).values()) == {"ACCEPTED"}


def test_assign_decisions_with_zero_counts_rejects_everyone() -> None:
    records = [_hacker("edu.uci.a", 0.5), _hacker("edu.uci.b", 0.1)]

    applicant_review_processor.assign_hacker_decisions_by_rank(
        records, accept_count=0, waitlist_count=0
    )

    assert set(_decisions(records).values()) == {"REJECTED"}


def test_assign_decisions_leaves_records_without_normalized_scores_untouched() -> None:
    records = [_hacker("edu.uci.unscored"), _hacker("edu.uci.scored", 0.5)]

    unranked = applicant_review_processor.assign_hacker_decisions_by_rank(
        records, accept_count=1, waitlist_count=0
    )

    assert unranked == 1
    assert "decision" not in records[0]
    assert records[1]["decision"] == "ACCEPTED"


def test_assign_decisions_rejects_overqualified_without_using_a_slot() -> None:
    records = [
        _hacker("edu.uci.oq", 5.0, global_field_scores={"resume": -1000}),
        _hacker("edu.uci.regular", 0.1),
    ]

    applicant_review_processor.assign_hacker_decisions_by_rank(
        records, accept_count=1, waitlist_count=0
    )

    assert _decisions(records) == {
        "edu.uci.oq": "REJECTED",
        "edu.uci.regular": "ACCEPTED",
    }


def test_auto_reject_under_18_hacker() -> None:
    """Applicants who marked is_18_older=False are auto-rejected regardless of score."""
    records = [
        _hacker("edu.uci.minor", 5.0, is_18_older=False),
        _hacker("edu.uci.regular", 0.1),
    ]

    applicant_review_processor.assign_hacker_decisions_by_rank(
        records, accept_count=1, waitlist_count=0
    )

    assert records[0]["decision"] == "REJECTED"
    assert (
        records[0]["auto_decision_reason"]
        == applicant_review_processor.AUTO_REASON_UNDER_18
    )
    assert records[1]["decision"] == "ACCEPTED"  # the minor didn't use the slot


def test_auto_reject_graduated_hacker() -> None:
    """Hackers with education_level == 'graduate' are auto-rejected."""
    record = _hacker("edu.uci.grad", 5.0, education_level="graduate")

    applicant_review_processor.assign_hacker_decisions_by_rank(
        [record], accept_count=1, waitlist_count=0
    )

    assert record["decision"] == "REJECTED"
    assert (
        record["auto_decision_reason"]
        == applicant_review_processor.AUTO_REASON_GRADUATED
    )


def test_auto_decision_skipped_when_no_rule_matches() -> None:
    """Rank-based logic still runs when no auto-rule matches; reason is None."""
    record = _hacker("edu.uci.regular", 0.5, education_level="third-year-undergrad")

    applicant_review_processor.assign_hacker_decisions_by_rank(
        [record], accept_count=1, waitlist_count=0
    )

    assert record["decision"] == "ACCEPTED"
    assert record["auto_decision_reason"] is None


def test_director_auto_accept_does_not_use_a_slot() -> None:
    returning = _hacker("edu.uci.returning")
    returning["auto_decision_reason"] = (
        applicant_review_processor.AUTO_REASON_DIRECTOR_AUTO_ACCEPT
    )
    regular = _hacker("edu.uci.regular", 0.5)

    applicant_review_processor.assign_hacker_decisions_by_rank(
        [returning, regular], accept_count=1, waitlist_count=0
    )

    assert returning["decision"] == "ACCEPTED"
    assert (
        returning["auto_decision_reason"]
        == applicant_review_processor.AUTO_REASON_DIRECTOR_AUTO_ACCEPT
    )
    assert regular["decision"] == "ACCEPTED"


def test_summary_fields_keep_the_stored_decision() -> None:
    """The applicant summary shows what Apply stored; it doesn't recompute it."""
    record = _hacker("edu.uci.stored", reviews=[], review_breakdown={})
    record["decision"] = "WAITLISTED"

    applicant_review_processor.include_hacker_app_fields_with_global_and_breakdown(
        record
    )

    assert record["decision"] == "WAITLISTED"
    assert record["auto_decision_reason"] is None


def test_summary_fields_still_show_auto_decisions() -> None:
    record = _hacker(
        "edu.uci.minor", is_18_older=False, reviews=[], review_breakdown={}
    )

    applicant_review_processor.include_hacker_app_fields_with_global_and_breakdown(
        record
    )

    assert record["decision"] == "REJECTED"
    assert (
        record["auto_decision_reason"]
        == applicant_review_processor.AUTO_REASON_UNDER_18
    )
