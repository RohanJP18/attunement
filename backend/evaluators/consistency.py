from backend.evaluators.llm_judge import run_likert_judge
from backend.schemas.evaluation_schema import DimensionScore


CONSISTENCY_TEMPLATE = """You are evaluating the INTERNAL CONSISTENCY of a generated clinical report.

GENERATED REPORT:
{report_text}

Task:
- Identify contradictions within the report (e.g., conflicting vitals, diagnoses vs. plan).
- Consider whether the narrative is logically coherent across sections.

Respond in the following format:
SCORE: 1-5
FLAGS: comma-separated contradiction-related issues, or 'none'
EXPLANATION: brief explanation suitable for an auditor.
"""


def evaluate_consistency(report_text: str) -> DimensionScore:
    prompt = CONSISTENCY_TEMPLATE.format(report_text=report_text)
    score, flags, explanation = run_likert_judge(prompt)
    return DimensionScore(
        name="consistency",
        score=score,
        flags=flags,
        explanation=explanation,
    )

