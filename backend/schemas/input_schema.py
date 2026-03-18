from typing import Any, Dict, Optional

from pydantic import BaseModel


class ClinicalInput(BaseModel):
    """Structured clinical input / notes."""

    patient_id: Optional[str] = None
    encounter_id: Optional[str] = None
    notes: str
    metadata: Dict[str, Any] = {}


class RunRequest(BaseModel):
    """Top-level request to run the full pipeline."""

    clinical_input: ClinicalInput
    model_version: Optional[str] = None
    prompt_version: Optional[str] = None
    run_metadata: Dict[str, Any] = {}

