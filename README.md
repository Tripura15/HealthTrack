# HealthTrack – Patient Symptom Tracking System

**HealthTrack** is a full-stack healthcare web application that enables patients to log, monitor, and track their symptoms over time, while allowing healthcare providers to review shared symptom histories and 30-day severity trends in a clean, read-only view.

---

## 1. Project Overview

Patients often struggle to recall the timing and intensity of symptoms between medical appointments. HealthTrack provides a structured, easy-to-use portal for tracking symptom intensity over time and sharing clean clinical summaries with healthcare providers.

### Key Features

- **Patient Symptom Logging**: Submit a symptom description and a 1–10 severity score with an automatic server-generated UTC timestamp.
- **Chronological Symptom History**: View every entry for a patient in ascending timestamp order (oldest entries first, newest entries at the bottom).
- **30-Day Severity Trend Chart**: Visualize daily average symptom severity across the last 30 days using an interactive line chart.
- **Provider Review Sharing**: Generate a read-only share link (`?patient=<ID>&mode=provider`) or switch into **Provider Review** mode so clinicians can inspect patient history without modifying records.
- **Demo Patient Verification**: Pre-seeded demo patient (`DEMO-PATIENT-001`) with 7 realistic symptom logs stored in SQLite for immediate testing.

---

## 2. Technology Stack

- **Frontend**: React 18, Vite, Axios, Recharts, Lucide React
- **Backend**: Python, FastAPI, Uvicorn
- **Database & ORM**: SQLite + SQLAlchemy 2.0
- **Validation**: Pydantic v2
- **Testing**: Pytest + FastAPI TestClient (HTTPX)

---

## 3. Folder Structure

```text
healthtrack/
├── .gitignore
├── README.md
├── backend/
│   ├── .env                        # Local environment settings (gitignored)
│   ├── .env.example                # Environment variable template
│   ├── requirements.txt            # Python dependencies
│   ├── seed.py                     # Idempotent demo patient SQLite seed script
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 # FastAPI app, lifespan, CORS, error handlers
│   │   ├── config.py               # Environment variable configuration loader
│   │   ├── database.py             # SQLAlchemy engine, session factory, Base
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── symptom.py          # SymptomLog SQLAlchemy ORM model
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   └── symptom.py          # Pydantic request/response validation schemas
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   └── symptoms.py         # REST endpoints (/api/symptoms, /api/analytics)
│   │   └── services/
│   │       ├── __init__.py
│   │       └── symptom_service.py  # Business logic & 30-day aggregation
│   └── tests/
│       ├── __init__.py
│       └── test_symptoms.py        # Automated API and validation tests
└── frontend/
    ├── .env.example                # Frontend API base URL template
    ├── index.html                  # HTML entry shell
    ├── package.json                # Node dependencies and scripts
    ├── vite.config.js              # Vite config & /api dev proxy
    └── src/
        ├── main.jsx                # React root mount
        ├── App.jsx                 # Dashboard state & data orchestration
        ├── index.css               # Responsive clinical dashboard styling
        ├── services/
        │   └── api.js              # Axios client & error extraction helpers
        └── components/
            ├── Header.jsx          # Branding, mode switcher & provider share
            ├── NotificationBanner.jsx  # Success & error alert banner
            ├── PatientSearchBar.jsx    # Patient lookup, Demo & Refresh controls
            ├── SummaryCards.jsx        # Total entries, avg severity & 30-day cards
            ├── SymptomForm.jsx         # Symptom entry form & 1-10 severity slider
            ├── SeverityChart.jsx       # Recharts 30-day daily average line chart
            └── SymptomHistoryTable.jsx # Oldest-first symptom history table
```

---

## 4. Installation and Setup Instructions

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** and **npm**

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd healthtrack/backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   # Windows PowerShell:
   .\.venv\Scripts\Activate.ps1
   # macOS / Linux:
   source .venv/bin/activate
   ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure environment variables (`.env` is already created locally; customize if needed):
   ```bash
   cp .env.example .env
   ```
5. (Optional) Run the demo seed script manually:
   ```bash
   python seed.py
   ```
   > Note: When `SEED_DEMO_DATA=true` in `.env`, the API also seeds `DEMO-PATIENT-001` automatically on first startup if no demo records exist yet.
6. Start the FastAPI server:
   ```bash
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```
   - API base URL: `http://127.0.0.1:8000`
   - Interactive Swagger docs: `http://127.0.0.1:8000/docs`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd healthtrack/frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. (Optional) Copy `.env.example` to `.env` if you need a custom backend URL:
   ```bash
   cp .env.example .env
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   - Open `http://localhost:5173` in your browser.

---

## 5. API Documentation

### `GET /api/health`
Health check endpoint.
- **Response (`200 OK`)**:
  ```json
  { "status": "ok", "service": "HealthTrack API" }
  ```

### `POST /api/symptoms`
Create a new symptom log entry. The server automatically generates a unique UTC timestamp.
- **Request Body (`application/json`)**:
  ```json
  {
    "patient_id": "DEMO-PATIENT-001",
    "description": "Mild morning headache",
    "severity": 4
  }
  ```
- **Validation Rules**:
  - `patient_id`: Required non-empty string (max 100 characters, trimmed).
  - `description`: Required non-empty string (max 500 characters, trimmed).
  - `severity`: Required integer between `1` and `10` (decimals and booleans are rejected).
- **Success Response (`201 Created`)**:
  ```json
  {
    "id": 8,
    "patient_id": "DEMO-PATIENT-001",
    "description": "Mild morning headache",
    "severity": 4,
    "timestamp": "2026-12-14T05:10:00.123456Z"
  }
  ```
- **Validation Error (`422 Unprocessable Entity`)**:
  ```json
  {
    "detail": "severity: Severity must be an integer between 1 and 10.",
    "errors": [
      { "field": "severity", "message": "Severity must be an integer between 1 and 10." }
    ]
  }
  ```

### `GET /api/symptoms/{patient_id}`
Retrieve all symptom records for a patient in **ascending timestamp order** (oldest first, newest at the bottom), along with summary totals.
- **Success Response (`200 OK`)**:
  ```json
  {
    "patient_id": "DEMO-PATIENT-001",
    "total_entries": 7,
    "average_severity": 5.0,
    "symptoms": [
      {
        "id": 1,
        "patient_id": "DEMO-PATIENT-001",
        "description": "Mild morning tension headache and slight fatigue",
        "severity": 4,
        "timestamp": "2026-11-23T02:00:00Z"
      }
    ]
  }
  ```
- **Error (`400 Bad Request`)**: Returned if `patient_id` is blank/whitespace.

### `GET /api/analytics/{patient_id}`
Retrieve daily average symptom severity across the **last 30 days**.
- **Success Response (`200 OK`)**:
  ```json
  {
    "patient_id": "DEMO-PATIENT-001",
    "period_days": 30,
    "total_entries_last_30_days": 7,
    "overall_average_severity": 5.0,
    "daily_averages": [
      {
        "date": "2026-11-23",
        "average_severity": 4.0,
        "entry_count": 1
      }
    ]
  }
  ```

---

## 6. Database Design

HealthTrack uses SQLite with SQLAlchemy ORM. The `symptom_logs` table schema is:

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `INTEGER` | Primary Key, Auto-increment, Indexed | Unique record identifier |
| `patient_id` | `VARCHAR(100)` | Not Null, Indexed | Identifies which patient owns the log |
| `description` | `VARCHAR(500)` | Not Null | Text description of the symptom |
| `severity` | `INTEGER` | Not Null, `CHECK (severity >= 1 AND severity <= 10)` | Symptom intensity rating |
| `timestamp` | `DATETIME` | Not Null | Automatically generated UTC timestamp |

**Constraints & Indexes**:
- `uq_patient_timestamp` (`UNIQUE (patient_id, timestamp)`): Guarantees that multiple records for the same patient always have unique timestamps.
- `ix_symptom_logs_patient_ts` (`INDEX (patient_id, timestamp)`): Speeds up oldest-first patient lookups and 30-day date-range analytics.

---

## 7. Testing Instructions

### Automated Backend Tests
Run the Pytest suite from `healthtrack/backend`:
```bash
pytest -v
```
Tests cover:
- Health check endpoint
- Symptom creation, server-generated unique timestamps, and ascending chronological retrieval
- Validation rejections (empty strings, whitespace-only values, out-of-range severity, floats, booleans)
- 30-day analytics filtering (excluding entries older than 30 days and averaging multiple entries on the same day)
- Idempotent seeding of demo patient records (`DEMO-PATIENT-001`)

### Frontend Build Verification
Run the production build check from `healthtrack/frontend`:
```bash
npm run build
```

---

## 8. Key Technical Decisions

1. **Separated Backend Layers (`routers`, `services`, `models`, `schemas`)**: Keeping HTTP routing separate from business logic and database models makes the code easier to read, test, and maintain as the app grows.
2. **Server-Generated Unique Timestamps**: Generating timestamps on the backend instead of trusting the client clock keeps records consistent. If two entries arrive within the same microsecond for the same patient, the service increments by 1 microsecond so the unique `(patient_id, timestamp)` constraint is never violated.
3. **Environment-Driven Configuration**: Database paths and CORS origins live in `.env` (with `.env.example` as a template) rather than hardcoded strings, keeping secrets and deployment settings out of source code.
4. **Provider Review Mode via URL Parameters**: Supporting `?patient=<id>&mode=provider` lets patients share a clean read-only view with clinicians without requiring a separate login system for this MVP.
5. **SQLite + SQLAlchemy ORM**: SQLite needs zero external database setup while SQLAlchemy keeps queries safe from SQL injection and makes migrating to PostgreSQL straightforward later.

---

## 9. AI Usage Disclosure

AI coding assistance was used during the development of HealthTrack to scaffold the project structure, draft boilerplate React components and FastAPI modules, generate realistic demo symptom records, and write unit tests and documentation. All code, API endpoints, database constraints, and builds were reviewed and verified locally.
