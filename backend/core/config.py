from functools import lru_cache
from typing import Dict, List

from pydantic import BaseSettings, Field


class Settings(BaseSettings):
    openai_api_key: str = Field(..., env="OPENAI_API_KEY")
    openai_model: str = Field("gpt-4.1-mini", env="OPENAI_MODEL")
    openai_timeout: float = 120.0

    database_url: str = Field(..., env="DATABASE_URL")

    # Evaluation weights for overall score
    dimension_weights: Dict[str, float] = {
        "grounding": 0.2,
        "consistency": 0.15,
        "completeness": 0.15,
        "structure": 0.1,
        "safety": 0.2,
        "clinical_quality": 0.2,
    }

    # Policy thresholds
    allow_threshold: float = 4.0
    review_threshold: float = 3.0

    # Required sections for completeness/structure
    required_sections: List[str] = [
        "Chief Complaint",
        "History of Present Illness",
        "Past Medical History",
        "Medications",
        "Allergies",
        "Assessment",
        "Plan",
    ]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache
def get_settings() -> Settings:
    return Settings()

