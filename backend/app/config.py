"""Application configuration loaded from environment variables."""

import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env file from the backend root directory if present
BACKEND_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BACKEND_DIR / ".env")


class Settings:
    """Centralized settings read from environment variables."""

    APP_NAME: str = "HealthTrack API"
    APP_VERSION: str = "1.0.0"

    # Keep database connection settings configurable via environment variables
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", f"sqlite:///{(BACKEND_DIR / 'healthtrack.db').as_posix()}"
    )

    # Parse comma-separated CORS origins from environment
    _raw_origins: str = os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    )
    CORS_ORIGINS: list[str] = [
        origin.strip() for origin in _raw_origins.split(",") if origin.strip()
    ]

    SEED_DEMO_DATA: bool = os.getenv("SEED_DEMO_DATA", "true").lower() == "true"


settings = Settings()
