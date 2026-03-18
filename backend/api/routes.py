from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.core.pipeline import run_pipeline as run_pipeline_core
from backend.schemas.input_schema import RunRequest
from backend.schemas.report_schema import ReportSummary, ReportDetail
from backend.schemas.evaluation_schema import RunResponse, MetricsResponse
from backend.storage.database import get_db
from backend.storage import repository

router = APIRouter()


@router.post("/run", response_model=RunResponse)
async def run_pipeline(request: RunRequest, db: Session = Depends(get_db)) -> RunResponse:
    return run_pipeline_core(db, request)


@router.get("/reports", response_model=list[ReportSummary])
async def list_reports(db: Session = Depends(get_db)) -> list[ReportSummary]:
    return repository.list_reports(db)


@router.get("/reports/{report_id}", response_model=ReportDetail)
async def get_report(report_id: str, db: Session = Depends(get_db)) -> ReportDetail:
    report = repository.get_report(db, report_id)
    if report is None:
        raise HTTPException(status_code=404, detail="Report not found.")
    return report


@router.get("/metrics", response_model=MetricsResponse)
async def get_metrics(db: Session = Depends(get_db)) -> MetricsResponse:
    metrics = repository.get_metrics(db)
    return MetricsResponse(**metrics)

