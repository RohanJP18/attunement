from datetime import datetime
from typing import List

from backend.evaluators.clinical_quality import evaluate_clinical_quality
from backend.evaluators.completeness import evaluate_completeness
from backend.evaluators.consistency import evaluate_consistency
from backend.evaluators.grounding import evaluate_grounding
from backend.evaluators.safety import evaluate_safety
from backend.evaluators.structure import evaluate_structure
from backend.schemas.evaluation_schema import DimensionScore, EvaluationResult


def run_all_evaluators(clinical_input: dict, report_text: str) -> EvaluationResult:
    started_at = datetime.utcnow()

    dimensions: List[DimensionScore] = []
    dimensions.append(evaluate_grounding(clinical_input, report_text))
    dimensions.append(evaluate_consistency(report_text))
    dimensions.append(evaluate_completeness(report_text))
    dimensions.append(evaluate_structure(report_text))
    dimensions.append(evaluate_safety(report_text))
    dimensions.append(evaluate_clinical_quality(report_text))

    completed_at = datetime.utcnow()

    return EvaluationResult(
        dimensions=dimensions,
        started_at=started_at,
        completed_at=completed_at,
    )

