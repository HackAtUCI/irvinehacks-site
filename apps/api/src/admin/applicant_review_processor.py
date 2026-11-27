from datetime import datetime
from typing import Any, Optional

from models.ApplicationData import Decision
from models.user_record import Role, Status
from .score_normalizing_handler import IH_WEIGHTING_CONFIG

OVERQUALIFIED = -3
OVERQUALIFIED_GLOBAL_SCORE = -1000
NOT_FULLY_REVIEWED = -1
NON_SCORING_IH_FIELDS = {"previous_experience", "has_socials"}
ZOTHACKS_REVIEW_FIELDS = {
    "collaboration_saq",
    "tech_inspiration_saq",
    "uci_gift_saq",
    "peter_thought_process_saq",
}

AUTO_REASON_UNDER_18 = "UNDER_18"
AUTO_REASON_GRADUATED = "GRADUATED"
AUTO_REASON_DIRECTOR_AUTO_ACCEPT = "DIRECTOR_AUTO_ACCEPT"

scores_to_decisions: dict[Optional[int], Decision] = {
    100: Decision.ACCEPTED,
    -2: Decision.WAITLISTED,
    0: Decision.REJECTED,
}


def _is_overqualified_global_score(score: object) -> bool:
    return isinstance(score, (int, float)) and score <= OVERQUALIFIED_GLOBAL_SCORE


def _is_overqualified_review_score(score: object) -> bool:
    return isinstance(score, (int, float)) and score == OVERQUALIFIED


def _has_overqualified_marker(application_data: dict[str, Any]) -> bool:
    global_field_scores = application_data.get("global_field_scores", {})
    if isinstance(global_field_scores, dict) and any(
        _is_overqualified_global_score(score) for score in global_field_scores.values()
    ):
        return True

    reviews = application_data.get("reviews", [])
    if isinstance(reviews, list) and any(
        len(review) >= 3 and _is_overqualified_review_score(review[2])
        for review in reviews
    ):
        return True

    return False


# TODO: Make this function only used for old applicant summary
# meaning remove the resume_reviewed
def include_hacker_app_fields(
    applicant_record: dict[str, Any], accept_threshold: float, waitlist_threshold: float
) -> None:
    _include_decision_based_on_threshold(
        applicant_record, accept_threshold, waitlist_threshold
    )
    _include_reviewers(applicant_record)
    _include_avg_score(applicant_record)
    _include_overqualified(applicant_record)
    _include_resume_reviewed(applicant_record)


def include_hacker_app_fields_with_global_and_breakdown(
    applicant_record: dict[str, Any], accept_threshold: float, waitlist_threshold: float
) -> None:
    """For applicant summary where global and breakdown scores are used"""
    _include_decision_based_on_threshold_and_score_breakdown(
        applicant_record, accept_threshold, waitlist_threshold
    )
    _include_reviewers(applicant_record)
    _include_avg_score_with_global_and_breakdown(applicant_record)
    _include_overqualified(applicant_record)
    _include_resume_reviewed(applicant_record)


def include_review_decision(applicant_record: dict[str, Any]) -> None:
    """Sets the applicant's decision as the last submitted review decision or None."""
    if _apply_auto_decision_if_any(applicant_record):
        return
    reviews = applicant_record["application_data"]["reviews"]
    score: Optional[int] = reviews[-1][2] if reviews else None
    applicant_record["decision"] = scores_to_decisions.get(score)


def include_hacker_app_detail_fields(applicant_record: dict[str, Any]) -> None:
    """Set detail fields using the same logic as the hacker applicant list view."""
    application_data = applicant_record.get("application_data", {})
    if not isinstance(application_data, dict):
        applicant_record["avg_score"] = NOT_FULLY_REVIEWED
        applicant_record["is_overqualified"] = False
        return

    if "tech_inspiration_saq" in application_data:
        applicant_record["avg_score"] = _get_avg_score(
            application_data.get("reviews", []),
            application_data.get("global_field_scores", {}),
        )
    else:
        applicant_record["avg_score"] = _get_avg_score_with_globals_and_breakdown(
            application_data.get("review_breakdown", {}),
            application_data.get("global_field_scores", {}),
            IH_WEIGHTING_CONFIG,
        )
    _include_overqualified(applicant_record)


def get_unique_reviewers(applicant_record: dict[str, Any]) -> set[str]:
    reviews = applicant_record["application_data"]["reviews"]
    unique_reviewers = {t[1] for t in reviews}
    return unique_reviewers


def _get_last_score(reviewer: str, reviews: list[tuple[str, str, float]]) -> float:
    for review in reversed(reviews):
        if review[1] == reviewer:
            return review[2]
    return NOT_FULLY_REVIEWED


# TODO: Make this function only used for old applicant summary
# meaning remove the global_field_scores usage
def _get_avg_score(
    reviews: list[tuple[str, str, float]], global_field_scores: dict[str, Any]
) -> float:
    # Check global_field_scores first - if any value is explicitly OQ,
    # return OVERQUALIFIED. Other negative values can be UI sentinels.
    if global_field_scores and any(
        _is_overqualified_global_score(score) for score in global_field_scores.values()
    ):
        return OVERQUALIFIED

    unique_reviewers = {t[1] for t in reviews}
    num_reviewers = len(unique_reviewers)
    if num_reviewers == 0:
        return NOT_FULLY_REVIEWED

    last_score = _get_last_score(unique_reviewers.pop(), reviews)
    if num_reviewers == 1:
        return last_score

    last_score2 = _get_last_score(unique_reviewers.pop(), reviews)
    if any([last_score == OVERQUALIFIED, last_score2 == OVERQUALIFIED]):
        return OVERQUALIFIED
    return (last_score + last_score2) / 2


def _get_avg_score_with_globals_and_breakdown(
    review_breakdowns: dict[str, dict[str, int]],
    global_field_scores: dict[str, int],
    weight_config: dict[str, tuple[int, float]],
) -> float:
    # Check global_field_scores first - if any value is explicitly OQ,
    # return OVERQUALIFIED. Other negative values can be UI sentinels.
    if global_field_scores and any(
        _is_overqualified_global_score(score) for score in global_field_scores.values()
    ):
        return OVERQUALIFIED

    if len(review_breakdowns) < 1:
        return NOT_FULLY_REVIEWED

    num_reviewers = len(review_breakdowns)

    # Review breakdowns should be the most recent scores
    total_score: float = num_reviewers * sum(global_field_scores.values())
    for breakdown in review_breakdowns.values():
        breakdown_score = 0.0
        breakdown_weight = 0.0
        for field, score in breakdown.items():
            # TODO: Fields from global_field_scores should not be in breakdowns
            # This check should be removed once breakdown models remove global fields
            if field in global_field_scores or field in NON_SCORING_IH_FIELDS:
                continue

            total, weight = weight_config[field]
            breakdown_score += (score / total) * weight
            breakdown_weight += weight

        if breakdown_weight:
            total_score += breakdown_score / breakdown_weight

    return round((total_score / num_reviewers) * 100.0, 3)


def _get_avg_normalized_score(application_data: dict[str, Any]) -> Optional[float]:
    normalized_scores = application_data.get("normalized_scores", {})
    if not isinstance(normalized_scores, dict) or not normalized_scores:
        return None

    scores = [
        score
        for score in normalized_scores.values()
        if isinstance(score, (int, float))
    ]
    if not scores:
        return None

    avg_score = sum(scores) / len(scores)
    extra_points = application_data.get("extra_points")
    if isinstance(extra_points, (int, float)):
        avg_score += extra_points

    return avg_score


def _has_zothacks_review_breakdown(
    review_breakdowns: dict[str, dict[str, int]],
) -> bool:
    return any(
        bool(set(breakdown) & ZOTHACKS_REVIEW_FIELDS)
        for breakdown in review_breakdowns.values()
    )


def assign_hacker_decisions_by_rank(
    records: list[dict[str, Any]], accept_count: int, waitlist_count: int
) -> int:
    """Sets `decision` on each record. Auto-decisions apply first and overqualified
    applicants are rejected. The rest are ranked by normalized score: the top
    accept_count are accepted, the next waitlist_count waitlisted, the rest rejected.

    Records with no normalized score are left untouched. Returns how many.
    """
    ranked: list[tuple[float, dict[str, Any]]] = []
    unranked = 0

    for record in records:
        if _apply_auto_decision_if_any(record):
            continue

        application_data = record.get("application_data") or {}
        if _has_overqualified_marker(application_data):
            record["decision"] = Decision.REJECTED
            continue

        score = _get_avg_normalized_score(application_data)
        if score is None:
            unranked += 1
            continue
        ranked.append((score, record))

    # Highest score first; _id breaks ties 
    ranked.sort(key=lambda pair: (-pair[0], pair[1]["_id"]))

    for position, (_, record) in enumerate(ranked):
        if position < accept_count:
            record["decision"] = Decision.ACCEPTED
        elif position < accept_count + waitlist_count:
            record["decision"] = Decision.WAITLISTED
        else:
            record["decision"] = Decision.REJECTED

    return unranked


def _include_decision_based_on_threshold(
    applicant_record: dict[str, Any], accept: float, waitlist: float
) -> None:
    if _apply_auto_decision_if_any(applicant_record):
        return
    application_data = applicant_record["application_data"]
    threshold_score = _get_avg_normalized_score(application_data)
    if threshold_score is None:
        if _has_zothacks_review_breakdown(
            application_data.get("review_breakdown", {})
        ):
            applicant_record["decision"] = None
            return
        threshold_score = _get_avg_score(
            application_data["reviews"],
            application_data.get("global_field_scores", {}),
        )
    if threshold_score >= accept:
        applicant_record["decision"] = Decision.ACCEPTED
    elif threshold_score >= waitlist:
        applicant_record["decision"] = Decision.WAITLISTED
    else:
        applicant_record["decision"] = Decision.REJECTED


def _include_decision_based_on_threshold_and_score_breakdown(
    applicant_record: dict[str, Any], accept: float, waitlist: float
) -> None:
    if _apply_auto_decision_if_any(applicant_record):
        return
    application_data = applicant_record["application_data"]
    threshold_score = _get_avg_normalized_score(application_data)
    if threshold_score is None:
        review_breakdown = application_data.get("review_breakdown", {})
        if _has_zothacks_review_breakdown(review_breakdown):
            applicant_record["decision"] = None
            return
        threshold_score = _get_avg_score_with_globals_and_breakdown(
            review_breakdown,
            application_data.get("global_field_scores", {}),
            IH_WEIGHTING_CONFIG,
        )
    if threshold_score >= accept:
        applicant_record["decision"] = Decision.ACCEPTED
    elif threshold_score >= waitlist:
        applicant_record["decision"] = Decision.WAITLISTED
    else:
        applicant_record["decision"] = Decision.REJECTED


def _is_graduated(app_data: dict[str, Any]) -> bool:
    education_level = app_data.get("education_level")
    if isinstance(education_level, str) and education_level.lower() == "graduate":
        return True

    grad_year = app_data.get("graduation_year")
    if isinstance(grad_year, int) and grad_year < datetime.now().year:
        return True

    return False


def _compute_rule_based_auto_decision(
    applicant_record: dict[str, Any],
) -> Optional[tuple[Decision, str]]:
    app_data = applicant_record.get("application_data", {}) or {}
    roles = applicant_record.get("roles", []) or []

    if app_data.get("is_18_older") is False:
        return Decision.REJECTED, AUTO_REASON_UNDER_18

    if _is_graduated(app_data):
        if Role.HACKER in roles:
            return Decision.REJECTED, AUTO_REASON_GRADUATED
        # if Role.MENTOR in roles:
        #     return Decision.ACCEPTED, AUTO_REASON_GRADUATED

    return None


def _compute_auto_decision(
    applicant_record: dict[str, Any],
) -> Optional[tuple[Decision, str]]:
    persisted = applicant_record.get("auto_decision_reason")
    if persisted == AUTO_REASON_DIRECTOR_AUTO_ACCEPT:
        return Decision.ACCEPTED, persisted
    if persisted == AUTO_REASON_UNDER_18:
        return Decision.REJECTED, persisted
    if persisted == AUTO_REASON_GRADUATED:
        return Decision.REJECTED, persisted

    return _compute_rule_based_auto_decision(applicant_record)


def get_auto_decision_status_update(
    applicant_record: dict[str, Any],
) -> Optional[dict[str, str]]:
    if applicant_record.get("status") != Status.PENDING_REVIEW:
        return None

    if applicant_record.get("auto_decision_reason") == AUTO_REASON_DIRECTOR_AUTO_ACCEPT:
        return {"status": Status.REVIEWED}

    rule_result = _compute_rule_based_auto_decision(applicant_record)
    if rule_result is None:
        return None

    _, reason = rule_result
    return {"status": Status.REVIEWED, "auto_decision_reason": reason}


def _apply_auto_decision_if_any(applicant_record: dict[str, Any]) -> bool:
    result = _compute_auto_decision(applicant_record)
    if result is None:
        applicant_record.setdefault("auto_decision_reason", None)
        return False

    decision, reason = result
    applicant_record["decision"] = decision
    applicant_record["auto_decision_reason"] = reason
    return True


def _include_reviewers(applicant_record: dict[str, Any]) -> None:
    unique_reviewers = get_unique_reviewers(applicant_record)
    applicant_record["reviewers"] = sorted(list(unique_reviewers))


def _include_avg_score(applicant_record: dict[str, Any]) -> None:
    applicant_record["avg_score"] = _get_avg_score(
        applicant_record["application_data"]["reviews"],
        applicant_record["application_data"].get("global_field_scores", {}),
    )


def _include_avg_score_with_global_and_breakdown(
    applicant_record: dict[str, Any],
) -> None:
    applicant_record["avg_score"] = _get_avg_score_with_globals_and_breakdown(
        applicant_record["application_data"].get("review_breakdown", {}),
        applicant_record["application_data"].get("global_field_scores", {}),
        IH_WEIGHTING_CONFIG,
    )


def _include_overqualified(applicant_record: dict[str, Any]) -> None:
    application_data = applicant_record.get("application_data", {})
    applicant_record["is_overqualified"] = isinstance(
        application_data, dict
    ) and _has_overqualified_marker(application_data)


def _include_resume_reviewed(applicant_record: dict[str, Any]) -> None:
    global_field_scores = applicant_record["application_data"].get(
        "global_field_scores", {}
    )
    applicant_record["resume_reviewed"] = "resume" in global_field_scores
