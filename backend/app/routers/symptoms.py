"""REST API routes for symptom logging and 30-day severity analytics."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.symptom import (
    AnalyticsResponse,
    SymptomCreate,
    SymptomListResponse,
    SymptomResponse,
)
from app.services import symptom_service

router = APIRouter(prefix="/api", tags=["Symptoms & Analytics"])


@router.post(
    "/symptoms",
    response_model=SymptomResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add a new symptom entry",
)
def add_symptom(payload: SymptomCreate, db: Session = Depends(get_db)):
    """Record a new symptom entry with an automatically generated UTC timestamp."""
    return symptom_service.create_symptom(db, payload)


@router.get(
    "/symptoms/{patient_id}",
    response_model=SymptomListResponse,
    status_code=status.HTTP_200_OK,
    summary="Retrieve all symptoms for a patient",
)
def list_patient_symptoms(patient_id: str, db: Session = Depends(get_db)):
    """Return all symptom entries for a patient sorted oldest-first."""
    return symptom_service.get_patient_symptoms(db, patient_id)


@router.get(
    "/analytics/{patient_id}",
    response_model=AnalyticsResponse,
    status_code=status.HTTP_200_OK,
    summary="Retrieve 30-day daily average severity analytics",
)
def get_patient_analytics(patient_id: str, db: Session = Depends(get_db)):
    """Return daily average symptom severity across the last 30 days."""
    return symptom_service.get_patient_analytics(db, patient_id, days=30)
