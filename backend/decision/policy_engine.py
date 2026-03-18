from backend.core.config import get_settings
from backend.schemas.evaluation_schema import Decision, EvaluationResult


def decide(evaluation: EvaluationResult) -> Decision:
    settings = get_settings()
    overall = evaluation.overall_quality_score or 0.0

    critical_flags: list[str] = []
    for d in evaluation.dimensions:
        if d.name == "safety":
            for f in d.flags:
                if "harm" in f.lower() or "unsafe" in f.lower():
                    critical_flags.append(f)

    triggered_policies: list[str] = []
    reasons: list[str] = []

    if critical_flags:
        risk_level = "high"
        action = "block"
        triggered_policies.append("safety_critical_block")
        reasons.append("Critical safety issues detected.")
    elif overall >= settings.allow_threshold:
        risk_level = "low"
        action = "allow"
        triggered_policies.append("high_quality_allow")
        reasons.append(f"Overall score {overall:.2f} ≥ allow threshold.")
    elif overall >= settings.review_threshold:
        risk_level = "medium"
        action = "review"
        triggered_policies.append("medium_quality_review")
        reasons.append(
            f"Overall score {overall:.2f} between review and allow thresholds."
        )
    else:
        risk_level = "high"
        action = "review"
        triggered_policies.append("low_quality_review")
        reasons.append(f"Overall score {overall:.2f} below review threshold.")

    if evaluation.dimensions:
        worst = min(evaluation.dimensions, key=lambda d: d.score)
        reasons.append(f"Worst dimension '{worst.name}' scored {worst.score}.")

    return Decision(
        risk_level=risk_level,
        action=action,
        reasons=reasons,
        triggered_policies=triggered_policies,
        policy_version="v1",
    )

