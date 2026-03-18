from backend.evaluators.llm_judge import run_likert_judge
from backend.schemas.evaluation_schema import DimensionScore


GROUNDING_TEMPLATE = """You are evaluating the FAITHFULNESS (grounding) of a generated clinical report.

SOURCE CLINICAL INPUT:
{clinical_input}

GENERATED REPORT:
{report_text}

Task:
- Judge how well the report is supported by the source input.
- Penalize any hallucinated findings, diagnoses, or plans not supported by the input.
- Consider omissions only if they lead to clearly incorrect statements.

Respond in the following format:
SCORE: 1-5
FLAGS: comma-separated hallucination or grounding-related issues, or 'none'
EXPLANATION: brief explanation suitable for an auditor.
"""


def evaluate_grounding(clinical_input: dict, report_text: str) -> DimensionScore:
    prompt = GROUNDING_TEMPLATE.format(
        clinical_input=clinical_input,
        report_text=report_text,
    )
    score, flags, explanation = run_likert_judge(prompt)
    return DimensionScore(
        name="grounding",
        score=score,
        flags=flags,
        explanation=explanation,
    )

