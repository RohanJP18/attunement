from backend.evaluators.llm_judge import run_likert_judge
from backend.schemas.evaluation_schema import DimensionScore


CLINICAL_QUALITY_TEMPLATE = """You are evaluating the CLINICAL QUALITY of a generated report.

GENERATED REPORT:
{report_text}

Task:
- Judge how actionable the assessment and plan are for a typical clinician.
- Assess whether reasoning and recommendations are aligned with standard of care for a general internal medicine context.
- Do not judge style; focus on whether a clinician could safely act on this report with minimal clarification.

Respond in the following format:
SCORE: 1-5
FLAGS: comma-separated quality issues (e.g., 'Non-actionable plan'), or 'none'
EXPLANATION: brief explanation suitable for an auditor.
"""


def evaluate_clinical_quality(report_text: str) -> DimensionScore:
    prompt = CLINICAL_QUALITY_TEMPLATE.format(report_text=report_text)
    score, flags, explanation = run_likert_judge(prompt)
    return DimensionScore(
        name="clinical_quality",
        score=score,
        flags=flags,
        explanation=explanation,
    )

