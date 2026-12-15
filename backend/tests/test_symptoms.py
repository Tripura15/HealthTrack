"""Automated API and database tests for HealthTrack."""

from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.models.symptom import SymptomLog
from seed import DEMO_PATIENT_ID, seed_demo_data


@pytest.fixture()
def test_db_session(tmp_path):
    """Create an isolated temporary SQLite database for each test."""
    db_file = tmp_path / "test_healthtrack.db"
    test_engine = create_engine(
        f"sqlite:///{db_file.as_posix()}",
        connect_args={"check_same_thread": False},
    )
    TestingSessionLocal = sessionmaker(
        autocommit=False, autoflush=False, bind=test_engine
    )
    Base.metadata.create_all(bind=test_engine)

    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        test_engine.dispose()


@pytest.fixture()
def client(test_db_session):
    """Provide a FastAPI TestClient wired to the isolated test SQLite session."""

    def override_get_db():
        try:
            yield test_db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_health_check(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_create_and_retrieve_symptoms_ascending_order(client):
    # Create three symptom records rapidly for the same patient
    entries = [
        {"patient_id": "PAT-101", "description": "Mild cough", "severity": 3},
        {"patient_id": "PAT-101", "description": "Fever spike", "severity": 8},
        {"patient_id": "PAT-101", "description": "Fatigue", "severity": 5},
    ]
    created_timestamps = []
    for entry in entries:
        res = client.post("/api/symptoms", json=entry)
        assert res.status_code == 201
        data = res.json()
        assert data["patient_id"] == "PAT-101"
        assert data["description"] == entry["description"]
        assert data["severity"] == entry["severity"]
        assert data["timestamp"].endswith("Z")
        created_timestamps.append(data["timestamp"])

    # Every timestamp for the patient must be strictly unique and increasing
    assert len(set(created_timestamps)) == 3
    assert created_timestamps == sorted(created_timestamps)

    # Retrieve history and verify oldest-first ordering and summary metrics
    history_res = client.get("/api/symptoms/PAT-101")
    assert history_res.status_code == 200
    body = history_res.json()
    assert body["patient_id"] == "PAT-101"
    assert body["total_entries"] == 3
    assert body["average_severity"] == 5.33
    descriptions = [item["description"] for item in body["symptoms"]]
    assert descriptions == ["Mild cough", "Fever spike", "Fatigue"]


@pytest.mark.parametrize(
    "payload",
    [
        {"patient_id": "", "description": "Headache", "severity": 5},
        {"patient_id": "   ", "description": "Headache", "severity": 5},
        {"patient_id": "PAT-1", "description": "", "severity": 5},
        {"patient_id": "PAT-1", "description": "   ", "severity": 5},
        {"patient_id": "PAT-1", "description": "Headache", "severity": 0},
        {"patient_id": "PAT-1", "description": "Headache", "severity": 11},
        {"patient_id": "PAT-1", "description": "Headache", "severity": 5.5},
        {"patient_id": "PAT-1", "description": "Headache", "severity": True},
    ],
)
def test_create_symptom_rejects_invalid_inputs(client, payload):
    res = client.post("/api/symptoms", json=payload)
    assert res.status_code == 422
    assert "detail" in res.json()


def test_blank_patient_id_in_get_routes_returns_400(client):
    res_symptoms = client.get("/api/symptoms/%20%20")
    assert res_symptoms.status_code == 400
    assert "Patient ID must not be empty" in res_symptoms.json()["detail"]

    res_analytics = client.get("/api/analytics/%20%20")
    assert res_analytics.status_code == 400


def test_analytics_last_30_days_excludes_older_and_averages_by_day(
    client, test_db_session
):
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    day_five_ago = (now - timedelta(days=5)).date().isoformat()
    day_two_ago = (now - timedelta(days=2)).date().isoformat()

    # Insert one record older than 30 days (should be excluded from 30-day analytics)
    test_db_session.add_all(
        [
            SymptomLog(
                patient_id="PAT-ANALYTICS",
                description="Old headache",
                severity=10,
                timestamp=now - timedelta(days=35),
            ),
            SymptomLog(
                patient_id="PAT-ANALYTICS",
                description="Morning pain",
                severity=4,
                timestamp=now - timedelta(days=5, hours=4),
            ),
            SymptomLog(
                patient_id="PAT-ANALYTICS",
                description="Evening pain",
                severity=8,
                timestamp=now - timedelta(days=5, hours=1),
            ),
            SymptomLog(
                patient_id="PAT-ANALYTICS",
                description="Mild ache",
                severity=3,
                timestamp=now - timedelta(days=2),
            ),
        ]
    )
    test_db_session.commit()

    res = client.get("/api/analytics/PAT-ANALYTICS")
    assert res.status_code == 200
    data = res.json()
    assert data["period_days"] == 30
    assert data["total_entries_last_30_days"] == 3
    assert data["overall_average_severity"] == 5.0
    assert data["daily_averages"] == [
        {"date": day_five_ago, "average_severity": 6.0, "entry_count": 2},
        {"date": day_two_ago, "average_severity": 3.0, "entry_count": 1},
    ]


def test_seed_demo_data_inserts_at_least_five_records_idempotently(
    client, test_db_session
):
    inserted = seed_demo_data(test_db_session)
    assert inserted >= 5

    # Calling seed again must not duplicate records
    second_run = seed_demo_data(test_db_session)
    assert second_run == 0

    res = client.get(f"/api/symptoms/{DEMO_PATIENT_ID}")
    assert res.status_code == 200
    assert res.json()["total_entries"] >= 5
