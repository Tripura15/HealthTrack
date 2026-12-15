"""Database seed utility for creating demo patient symptom records."""

from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine
from app.models.symptom import SymptomLog

DEMO_PATIENT_ID = "DEMO-PATIENT-001"


def build_demo_records(reference_utc: datetime | None = None) -> list[dict]:
    """Build 7 realistic symptom records across the past 21 days for the demo patient."""
    now = (reference_utc or datetime.now(timezone.utc)).replace(tzinfo=None)

    return [
        {
            "patient_id": DEMO_PATIENT_ID,
            "description": "Mild morning tension headache and slight fatigue",
            "severity": 4,
            "timestamp": now - timedelta(days=21, hours=3),
        },
        {
            "patient_id": DEMO_PATIENT_ID,
            "description": "Persistent frontal headache with light sensitivity",
            "severity": 7,
            "timestamp": now - timedelta(days=16, hours=5),
        },
        {
            "patient_id": DEMO_PATIENT_ID,
            "description": "Afternoon migraine episode and mild nausea",
            "severity": 8,
            "timestamp": now - timedelta(days=12, hours=6),
        },
        {
            "patient_id": DEMO_PATIENT_ID,
            "description": "Evening neck stiffness following migraine",
            "severity": 6,
            "timestamp": now - timedelta(days=12, hours=1),
        },
        {
            "patient_id": DEMO_PATIENT_ID,
            "description": "Dull sinus pressure after waking up",
            "severity": 5,
            "timestamp": now - timedelta(days=7, hours=4),
        },
        {
            "patient_id": DEMO_PATIENT_ID,
            "description": "Brief dizziness after standing up quickly",
            "severity": 3,
            "timestamp": now - timedelta(days=3, hours=2),
        },
        {
            "patient_id": DEMO_PATIENT_ID,
            "description": "Minor lingering fatigue, headache resolved",
            "severity": 2,
            "timestamp": now - timedelta(days=1, hours=2),
        },
    ]


def seed_demo_data(db: Session) -> int:
    """Insert demo patient records into SQLite if none exist yet. Returns inserted count."""
    existing_count = (
        db.query(SymptomLog)
        .filter(SymptomLog.patient_id == DEMO_PATIENT_ID)
        .count()
    )
    if existing_count > 0:
        return 0

    records = [SymptomLog(**entry) for entry in build_demo_records()]
    db.add_all(records)
    db.commit()
    return len(records)


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as session:
        inserted = seed_demo_data(session)
        print(
            f"Seeded {inserted} demo symptom records for {DEMO_PATIENT_ID}."
            if inserted
            else f"Demo records for {DEMO_PATIENT_ID} already exist."
        )
