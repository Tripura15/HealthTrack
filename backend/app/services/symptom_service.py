"""Service layer for symptom logging, retrieval, and 30-day analytics."""

from collections import defaultdict
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.symptom import SymptomLog
from app.schemas.symptom import (
    AnalyticsResponse,
    DailySeverityPoint,
    SymptomCreate,
    SymptomListResponse,
    SymptomResponse,
)


def normalize_patient_id(patient_id: str) -> str:
    """Trim whitespace and reject blank patient IDs."""
    cleaned = patient_id.strip()
    if not cleaned:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Patient ID must not be empty.",
        )
    if len(cleaned) > 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Patient ID must not exceed 100 characters.",
        )
    return cleaned


def _current_utc_naive() -> datetime:
    """Return current UTC time as a naive datetime for consistent SQLite storage."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def create_symptom(db: Session, payload: SymptomCreate) -> SymptomLog:
    """Create a new symptom log with an automatic, per-patient unique timestamp."""
    generated_ts = _current_utc_naive()

    # Check the latest timestamp for this patient to guarantee uniqueness
    # even if multiple requests arrive within the same microsecond.
    latest_record = (
        db.query(SymptomLog.timestamp)
        .filter(SymptomLog.patient_id == payload.patient_id)
        .order_by(SymptomLog.timestamp.desc())
        .first()
    )
    if latest_record is not None and generated_ts <= latest_record[0]:
        generated_ts = latest_record[0] + timedelta(microseconds=1)

    record = SymptomLog(
        patient_id=payload.patient_id,
        description=payload.description,
        severity=payload.severity,
        timestamp=generated_ts,
    )

    try:
        db.add(record)
        db.commit()
        db.refresh(record)
        return record
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not save symptom entry due to a timestamp conflict. Please retry.",
        ) from exc


def get_patient_symptoms(db: Session, patient_id: str) -> SymptomListResponse:
    """Retrieve all symptom entries for a patient ordered oldest-first."""
    cleaned_id = normalize_patient_id(patient_id)

    records = (
        db.query(SymptomLog)
        .filter(SymptomLog.patient_id == cleaned_id)
        .order_by(SymptomLog.timestamp.asc(), SymptomLog.id.asc())
        .all()
    )

    total_entries = len(records)
    average_severity = (
        round(sum(item.severity for item in records) / total_entries, 2)
        if total_entries > 0
        else 0.0
    )

    return SymptomListResponse(
        patient_id=cleaned_id,
        total_entries=total_entries,
        average_severity=average_severity,
        symptoms=[SymptomResponse.model_validate(item) for item in records],
    )


def get_patient_analytics(
    db: Session, patient_id: str, days: int = 30
) -> AnalyticsResponse:
    """Calculate daily average symptom severity for the last 30 days."""
    cleaned_id = normalize_patient_id(patient_id)
    cutoff = _current_utc_naive() - timedelta(days=days)

    records = (
        db.query(SymptomLog)
        .filter(
            SymptomLog.patient_id == cleaned_id,
            SymptomLog.timestamp >= cutoff,
        )
        .order_by(SymptomLog.timestamp.asc())
        .all()
    )

    # Group severity values by UTC calendar date (YYYY-MM-DD)
    daily_buckets: dict[str, list[int]] = defaultdict(list)
    for item in records:
        date_key = item.timestamp.date().isoformat()
        daily_buckets[date_key].append(item.severity)

    daily_averages = [
        DailySeverityPoint(
            date=date_key,
            average_severity=round(sum(scores) / len(scores), 2),
            entry_count=len(scores),
        )
        for date_key, scores in sorted(daily_buckets.items())
    ]

    total_entries = len(records)
    overall_avg = (
        round(sum(item.severity for item in records) / total_entries, 2)
        if total_entries > 0
        else 0.0
    )

    return AnalyticsResponse(
        patient_id=cleaned_id,
        period_days=days,
        total_entries_last_30_days=total_entries,
        overall_average_severity=overall_avg,
        daily_averages=daily_averages,
    )
