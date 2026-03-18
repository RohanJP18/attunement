from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel


class DimensionScore(BaseModel):
    name: str
    score: int  # 1–5 Likert
    flags: List[str] = []
    explanation: str
    metadata: Dict[str, Any] = {}


class EvaluationResult(BaseModel):
    dimensions: List[DimensionScore]
    overall_quality_score: Optional[float] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None


class Decision(BaseModel):
    risk_level: str  # low / medium / high
    action: str  # allow / review / block
    reasons: List[str]
    triggered_policies: List[str] = []
    policy_version: str = "v1"


class Recommendation(BaseModel):
    title: str
    description: str
    category: str


class RunResponse(BaseModel):
    report_id: str
    clinical_input: Dict[str, Any]
    report_text: str
    evaluation: EvaluationResult
    decision: Decision
    recommendations: List[Recommendation]
    created_at: datetime


class MetricSeriesPoint(BaseModel):
    timestamp: datetime
    value: float


class DimensionMetric(BaseModel):
    name: str
    distribution: Dict[str, int]  # key: score (1–5) as string, value: count


class RiskTrendPoint(BaseModel):
    timestamp: datetime
    low: int
    medium: int
    high: int


class FailureModeMetric(BaseModel):
    tag: str
    count: int


class MetricsResponse(BaseModel):
    total_runs: int
    average_quality_score: Optional[float] = None
    allow_count: int = 0
    review_count: int = 0
    block_count: int = 0
    dimensions: List[DimensionMetric]
    risk_trends: List[RiskTrendPoint]
    failure_modes: List[FailureModeMetric]

