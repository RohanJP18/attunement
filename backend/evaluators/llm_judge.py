from typing import List, Tuple

import openai

from backend.core.config import get_settings


def _call_judge(prompt: str) -> str:
    settings = get_settings()
    openai.api_key = settings.openai_api_key
    response = openai.ChatCompletion.create(
        model=settings.openai_model,
        messages=[
            {
                "role": "system",
                "content": "You are a strict clinical evaluation judge. "
                "You respond with structured, machine-parseable outputs.",
            },
            {"role": "user", "content": prompt},
        ],
        temperature=0.0,
        max_tokens=800,
        request_timeout=settings.openai_timeout,
    )
    return response.choices[0].message["content"]


def parse_likert_response(raw: str) -> Tuple[int, List[str], str]:
    """
    Expect a response of the form:
    SCORE: 1-5
    FLAGS: comma-separated list (or 'none')
    EXPLANATION: free text
    """
    score = 3
    flags: List[str] = []
    explanation_lines: List[str] = []

    for line in raw.splitlines():
        line = line.strip()
        if line.upper().startswith("SCORE:"):
            try:
                score = int(line.split(":", 1)[1].strip())
            except ValueError:
                score = 3
        elif line.upper().startswith("FLAGS:"):
            rest = line.split(":", 1)[1].strip()
            if rest.lower() != "none" and rest != "":
                flags = [f.strip() for f in rest.split(",") if f.strip()]
        elif line.upper().startswith("EXPLANATION:"):
            explanation_lines.append(line.split(":", 1)[1].strip())
        else:
            if explanation_lines:
                explanation_lines.append(line)

    explanation = "\n".join(explanation_lines).strip() or raw.strip()
    score = max(1, min(5, score))
    return score, flags, explanation


def run_likert_judge(prompt: str) -> Tuple[int, List[str], str]:
    raw = _call_judge(prompt)
    return parse_likert_response(raw)

