from collections import defaultdict
from datetime import datetime
from typing import Iterable, List, Optional, Sequence

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.schemas.evaluation_schema import (
    Decision,
    EvaluationResult,
    Recommendation,
)
from backend.schemas.report_schema import ReportDetail, ReportSummary
from backend.storage.models import DecisionLog, Evaluation, RecommendationRecord, Report


def create_run(
    db: Session,
    report_id: str,
    clinical_input: dict,
    report_text: str,
    evaluation: EvaluationResult,
    decision: Decision,
    recommendations: Sequence[Recommendation],
    model_version: Optional[str] = None,
    prompt_version: Optional[str] = None,
) -> None:
    now = datetime.utcnow()

    report = Report(
        id=report_id,
        clinical_input=clinical_input,
        report_text=report_text,
        model_version=model_version,
        prompt_version=prompt_version,
        created_at=now,
    )

    evaluation_row = Evaluation(
        id=f"eval_{report_id}",
        report_id=report_id,
        dimensions=[d.dict() for d in evaluation.dimensions],
        overall_quality_score=evaluation.overall_quality_score,
        started_at=evaluation.started_at,
        completed_at=evaluation.completed_at,
    )

    decision_row = DecisionLog(
        id=f"decision_{report_id}",
        report_id=report_id,
        risk_level=decision.risk_level,
        action=decision.action,
        reasons={"reasons": decision.reasons},
        triggered_policies={"policies": decision.triggered_policies},
        policy_version=decision.policy_version,
        created_at=now,
    )

    recommendation_rows: Iterable[RecommendationRecord] = [
        RecommendationRecord(
            id=f"rec_{report_id}_{idx}",
            report_id=report_id,
            title=r.title,
            description=r.description,
            category=r.category,
        )
        for idx, r in enumerate(recommendations)
    ]

    db.add(report)
    db.add(evaluation_row)
    db.add(decision_row)
    db.add_all(list(recommendation_rows))
    db.commit()


def get_report(db: Session, report_id: str) -> Optional[ReportDetail]:
    report = db.get(Report, report_id)
    if report is None:
        return None

    evaluation = db.execute(
        select(Evaluation).where(Evaluation.report_id == report_id)
    ).scalar_one_or_none()
    decision = db.execute(
        select(DecisionLog).where(DecisionLog.report_id == report_id)
    ).scalar_one_or_none()
    recommendation_rows = db.execute(
        select(RecommendationRecord).where(RecommendationRecord.report_id == report_id)
    ).scalars().all()

    if evaluation is None or decision is None:
        return None

    return ReportDetail(
        id=report.id,
        clinical_input=report.clinical_input,
        report_text=report.report_text,
        created_at=report.created_at,
        evaluation={
            "dimensions": evaluation.dimensions,
            "overall_quality_score": evaluation.overall_quality_score,
            "started_at": evaluation.started_at,
            "completed_at": evaluation.completed_at,
        },
        decision={
            "risk_level": decision.risk_level,
            "action": decision.action,
            "reasons": decision.reasons,
            "triggered_policies": decision.triggered_policies,
            "policy_version": decision.policy_version,
        },
        recommendations=[
            {
                "title": r.title,
                "description": r.description,
                "category": r.category,
            }
            for r in recommendation_rows
        ],
    )


def list_reports(db: Session, limit: int = 50) -> List[ReportSummary]:
    stmt = (
        select(Report, Evaluation, DecisionLog)
        .join(Evaluation, Evaluation.report_id == Report.id)
        .join(DecisionLog, DecisionLog.report_id == Report.id)
        .order_by(Report.created_at.desc())
        .limit(limit)
    )
    rows = db.execute(stmt).all()
    summaries: List[ReportSummary] = []
    for report, evaluation, decision in rows:
        summaries.append(
            ReportSummary(
                id=report.id,
                created_at=report.created_at,
                overall_score=evaluation.overall_quality_score,
                risk_level=decision.risk_level,
                action=decision.action,
                model_version=report.model_version,
                prompt_version=report.prompt_version,
            )
        )
    return summaries


def get_metrics(db: Session) -> dict:
    reports = db.execute(select(Report).order_by(Report.created_at.desc())).scalars().all()
    evaluations = db.execute(select(Evaluation)).scalars().all()
    decisions = db.execute(select(DecisionLog)).scalars().all()

    evaluation_by_report = {e.report_id: e for e in evaluations}
    decision_by_report = {d.report_id: d for d in decisions}

    dimension_scores: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    failure_mode_counts: dict[str, int] = defaultdict(int)
    risk_trend_buckets: dict[str, dict[str, int]] = defaultdict(
        lambda: {"low": 0, "medium": 0, "high": 0}
    )
    allow_count = 0
    review_count = 0
    block_count = 0
    quality_total = 0.0
    quality_count = 0

    for report in reports:
        evaluation = evaluation_by_report.get(report.id)
        decision = decision_by_report.get(report.id)
        if decision:
            if decision.action == "allow":
                allow_count += 1
            elif decision.action == "review":
                review_count += 1
            elif decision.action == "block":
                block_count += 1

        if evaluation and evaluation.overall_quality_score is not None:
            quality_total += float(evaluation.overall_quality_score)
            quality_count += 1

        if evaluation:
            created_date = report.created_at.date().isoformat()
            if decision:
                risk_trend_buckets[created_date][decision.risk_level] += 1

            for dimension in evaluation.dimensions or []:
                name = dimension.get("name", "unknown")
                score = str(int(dimension.get("score", 0)))
                dimension_scores[name][score] += 1
                for flag in dimension.get("flags", []) or []:
                    failure_mode_counts[flag] += 1

    return {
        "total_runs": len(reports),
        "average_quality_score": round(quality_total / quality_count, 2) if quality_count else None,
        "allow_count": allow_count,
        "review_count": review_count,
        "block_count": block_count,
        "dimensions": [
            {
                "name": name,
                "distribution": {
                    str(score): counts.get(str(score), 0) for score in range(1, 6)
                },
            }
            for name, counts in sorted(dimension_scores.items())
        ],
        "risk_trends": [
            {
                "timestamp": datetime.fromisoformat(date),
                "low": counts["low"],
                "medium": counts["medium"],
                "high": counts["high"],
            }
            for date, counts in sorted(risk_trend_buckets.items())
        ],
        "failure_modes": [
            {"tag": tag, "count": count}
            for tag, count in sorted(
                failure_mode_counts.items(), key=lambda item: (-item[1], item[0])
            )
        ],
    }

