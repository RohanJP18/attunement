from datetime import datetime
from uuid import uuid4

from sqlalchemy.orm import Session

from backend.decision.policy_engine import decide
from backend.decision.scoring import with_overall_score
from backend.evaluators.runner import run_all_evaluators
from backend.generator.report_generator import generate_report
from backend.recommendations.recommender import generate_recommendations
from backend.schemas.evaluation_schema import RunResponse
from backend.schemas.input_schema import RunRequest
from backend.storage.repository import create_run


def run_pipeline(db: Session, request: RunRequest) -> RunResponse:
    clinical_input = request.clinical_input.dict()
    report_id = str(uuid4())

    report_text, _meta = generate_report(request.clinical_input)

    evaluation = run_all_evaluators(clinical_input, report_text)
    evaluation = with_overall_score(evaluation)

    decision = decide(evaluation)
    recommendations = generate_recommendations(evaluation)

    created_at = datetime.utcnow()

    create_run(
        db=db,
        report_id=report_id,
        clinical_input=clinical_input,
        report_text=report_text,
        evaluation=evaluation,
        decision=decision,
        recommendations=recommendations,
        model_version=request.model_version or request.clinical_input.metadata.get("model_version"),
        prompt_version=request.prompt_version or request.clinical_input.metadata.get("prompt_version"),
    )

    return RunResponse(
        report_id=report_id,
        clinical_input=clinical_input,
        report_text=report_text,
        evaluation=evaluation,
        decision=decision,
        recommendations=recommendations,
        created_at=created_at,
    )

