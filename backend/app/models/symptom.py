"""Database model for patient symptom logs."""

from sqlalchemy import CheckConstraint, Column, DateTime, Index, Integer, String, UniqueConstraint

from app.database import Base


class SymptomLog(Base):
    """Represents a single patient symptom entry stored in the symptom_logs table."""

    __tablename__ = "symptom_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    patient_id = Column(String(100), nullable=False, index=True)
    description = Column(String(500), nullable=False)
    severity = Column(Integer, nullable=False)
    timestamp = Column(DateTime, nullable=False)

    __table_args__ = (
        # Guarantee each patient has unique timestamps across multiple records
        UniqueConstraint("patient_id", "timestamp", name="uq_patient_timestamp"),
        # Enforce severity bounds at the database level as an extra safeguard
        CheckConstraint("severity >= 1 AND severity <= 10", name="ck_severity_range"),
        # Speed up chronological queries and 30-day analytics lookups per patient
        Index("ix_symptom_logs_patient_ts", "patient_id", "timestamp"),
    )
