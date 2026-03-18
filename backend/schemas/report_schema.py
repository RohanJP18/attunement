from datetime import datetime
from typing import Any, Dict, Optional

from pydantic import BaseModel


class GeneratedReport(BaseModel):
    id: str
    text: str
    model_version: Optional[str] = None
    prompt_version: Optional[str] = None
    created_at: datetime


class ReportSummary(BaseModel):
    id: str
    created_at: datetime
    overall_score: Optional[float] = None
    risk_level: Optional[str] = None
    action: Optional[str] = None
    model_version: Optional[str] = None
    prompt_version: Optional[str] = None


class ReportDetail(BaseModel):
    id: str
    clinical_input: Dict[str, Any]
    report_text: str
    created_at: datetime
    evaluation: Dict[str, Any]
    decision: Dict[str, Any]
    recommendations: list[Dict[str, Any]]

