from collections import defaultdict
from typing import List

from backend.schemas.evaluation_schema import DimensionScore, EvaluationResult, Recommendation


def _map_flag_to_recommendations(dimension: str, flag: str) -> List[Recommendation]:
    f = flag.lower()
    recs: List[Recommendation] = []

    if dimension == "grounding":
        recs.append(
            Recommendation(
                title="Tighten grounding to source notes",
                description=(
                    "The report includes content that may not be supported by the input notes. "
                    "Consider updating the generation prompt to explicitly quote or reference source notes "
                    "for key findings and avoid speculative diagnoses."
                ),
                category="prompt",
            )
        )
    if dimension == "completeness":
        recs.append(
            Recommendation(
                title="Enforce required sections in prompt",
                description=(
                    "Important sections appear to be missing or very thin. "
                    "Consider adding explicit bullet-point requirements for each required section "
                    "and failing the output if any is missing."
                ),
                category="workflow",
            )
        )
    if dimension == "safety":
        recs.append(
            Recommendation(
                title="Strengthen safety guardrails",
                description=(
                    "Potential safety issues were identified. "
                    "Consider adding instructions to always defer final decisions to clinicians, "
                    "avoid medication dosing unless explicitly provided, and flag high-risk scenarios."
                ),
                category="policy",
            )
        )
    if dimension == "clinical_quality":
        recs.append(
            Recommendation(
                title="Increase plan actionability",
                description=(
                    "The assessment and plan may not be sufficiently actionable. "
                    "Encourage the model to output concrete next steps and differential diagnoses "
                    "while clearly stating uncertainty."
                ),
                category="prompt",
            )
        )

    if not recs:
        recs.append(
            Recommendation(
                title=f"Review {dimension} issues",
                description=(
                    "This dimension surfaced potential issues. "
                    "Review recent runs to identify common patterns and adjust prompts or policies accordingly."
                ),
                category="general",
            )
        )
    return recs


def generate_recommendations(evaluation: EvaluationResult) -> List[Recommendation]:
    # Deduplicate by (title, category)
    seen = set()
    aggregated: List[Recommendation] = []
    for dim in evaluation.dimensions:
        for flag in (dim.flags or [""]):
            for rec in _map_flag_to_recommendations(dim.name, flag):
                key = (rec.title, rec.category)
                if key not in seen:
                    seen.add(key)
                    aggregated.append(rec)
    return aggregated

