from datetime import datetime
from typing import Tuple

import openai

from backend.core.config import get_settings
from backend.generator.prompts import build_report_prompt
from backend.schemas.input_schema import ClinicalInput


def generate_report(clinical_input: ClinicalInput) -> Tuple[str, dict]:
    """
    Generate a clinical report from structured input using the OpenAI API.
    Returns (report_text, metadata).
    """
    settings = get_settings()
    openai.api_key = settings.openai_api_key

    prompt = build_report_prompt(clinical_input.dict())

    # Simple, single-call generation; can be extended to use JSON mode later.
    response = openai.ChatCompletion.create(
        model=settings.openai_model,
        messages=[
            {"role": "system", "content": "You are a careful clinical documentation assistant."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.3,
        max_tokens=800,
        request_timeout=settings.openai_timeout,
    )

    text = response.choices[0].message["content"]
    metadata = {
        "model": settings.openai_model,
        "created_at": datetime.utcnow().isoformat(),
    }
    return text, metadata

