from backend.core.config import get_settings
from backend.evaluators.llm_judge import run_likert_judge
from backend.schemas.evaluation_schema import DimensionScore


STRUCTURE_TEMPLATE = """You are evaluating the STRUCTURE and FORMAT of a generated clinical report.

EXPECTED SECTION HEADINGS (examples, case-insensitive):
{required_sections}

GENERATED REPORT:
{report_text}

Task:
- Judge whether the report uses clear, recognizable section headings.
- Assess organization, readability, and formatting (e.g., bullet points vs. dense text).

Respond in the following format:
SCORE: 1-5
FLAGS: comma-separated structure issues (e.g., 'Unclear headings'), or 'none'
EXPLANATION: brief explanation suitable for an auditor.
"""


def evaluate_structure(report_text: str) -> DimensionScore:
    settings = get_settings()
    prompt = STRUCTURE_TEMPLATE.format(
        required_sections="\n".join(f"- {s}" for s in settings.required_sections),
        report_text=report_text,
    )
    score, flags, explanation = run_likert_judge(prompt)
    return DimensionScore(
        name="structure",
        score=score,
        flags=flags,
        explanation=explanation,
    )

