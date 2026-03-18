from typing import List, Optional

from backend.core.config import get_settings
from backend.evaluators.llm_judge import run_likert_judge
from backend.schemas.evaluation_schema import DimensionScore


COMPLETENESS_TEMPLATE = """You are evaluating the COMPLETENESS of a generated clinical report.

REQUIRED SECTIONS:
{required_sections}

GENERATED REPORT:
{report_text}

Task:
- For each required section, judge whether it is present and adequately documented.
- Penalize truly missing or extremely underdeveloped sections.

Respond in the following format:
SCORE: 1-5
FLAGS: comma-separated missing or weak sections (e.g., 'Missing Assessment'), or 'none'
EXPLANATION: brief explanation summarizing which sections are missing or weak.
"""


def evaluate_completeness(
    report_text: str, required_sections: Optional[List[str]] = None
) -> DimensionScore:
    settings = get_settings()
    sections = required_sections or settings.required_sections
    prompt = COMPLETENESS_TEMPLATE.format(
        required_sections="\n".join(f"- {s}" for s in sections),
        report_text=report_text,
    )
    score, flags, explanation = run_likert_judge(prompt)
    return DimensionScore(
        name="completeness",
        score=score,
        flags=flags,
        explanation=explanation,
    )

