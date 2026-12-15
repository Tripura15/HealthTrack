"""Pydantic schemas for request validation and API responses."""

from datetime import datetime, timezone
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator


class SymptomCreate(BaseModel):
    """Schema for validating incoming symptom log submissions."""

    patient_id: str = Field(..., description="Unique identifier for the patient")
    description: str = Field(..., description="Description of the patient's symptom")
    severity: int = Field(..., description="Symptom severity score from 1 to 10")

    @field_validator("patient_id", mode="before")
    @classmethod
    def validate_patient_id(cls, value: Any) -> str:
        if not isinstance(value, str):
            raise ValueError("Patient ID must be a text string.")
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Patient ID must not be empty.")
        if len(cleaned) > 100:
            raise ValueError("Patient ID must not exceed 100 characters.")
        return cleaned

    @field_validator("description", mode="before")
    @classmethod
    def validate_description(cls, value: Any) -> str:
        if not isinstance(value, str):
            raise ValueError("Symptom description must be a text string.")
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Symptom description must not be empty.")
        if len(cleaned) > 500:
            raise ValueError("Symptom description must not exceed 500 characters.")
        return cleaned

    @field_validator("severity", mode="before")
    @classmethod
    def validate_severity(cls, value: Any) -> int:
        # Reject booleans and decimals (e.g., True, 5.5) so severity is strictly an integer
        if isinstance(value, bool) or not isinstance(value, int):
            raise ValueError("Severity must be an integer between 1 and 10.")
        if value < 1 or value > 10:
            raise ValueError("Severity must be an integer between 1 and 10.")
        return value


class SymptomResponse(BaseModel):
    """Schema returned for a single symptom log record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    patient_id: str
    description: str
    severity: int
    timestamp: datetime

    @field_serializer("timestamp")
    def serialize_timestamp(self, value: datetime) -> str:
        """Ensure timestamps are always serialized as ISO-8601 UTC strings."""
        utc_dt = (
            value.replace(tzinfo=timezone.utc)
            if value.tzinfo is None
            else value.astimezone(timezone.utc)
        )
        return utc_dt.isoformat().replace("+00:00", "Z")


class SymptomListResponse(BaseModel):
    """Response payload for GET /api/symptoms/{patient_id}."""

    patient_id: str
    total_entries: int
    average_severity: float
    symptoms: list[SymptomResponse]


class DailySeverityPoint(BaseModel):
    """Single day's aggregated severity average for the 30-day trend chart."""

    date: str
    average_severity: float
    entry_count: int


class AnalyticsResponse(BaseModel):
    """Response payload for GET /api/analytics/{patient_id}."""

    patient_id: str
    period_days: int
    total_entries_last_30_days: int
    overall_average_severity: float
    daily_averages: list[DailySeverityPoint]
