from typing import Dict, Iterable

from backend.core.config import get_settings
from backend.schemas.evaluation_schema import DimensionScore, EvaluationResult


def compute_overall_score(dimensions: Iterable[DimensionScore]) -> float:
    settings = get_settings()
    weights: Dict[str, float] = settings.dimension_weights

    total_weight = 0.0
    weighted_sum = 0.0
    for d in dimensions:
        weight = weights.get(d.name, 0.0)
        if weight <= 0:
            continue
        total_weight += weight
        weighted_sum += weight * float(d.score)

    if total_weight == 0:
        return 0.0

    return weighted_sum / total_weight


def with_overall_score(result: EvaluationResult) -> EvaluationResult:
    overall = compute_overall_score(result.dimensions)
    result.overall_quality_score = overall
    return result

