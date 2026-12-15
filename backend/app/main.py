"""FastAPI application entrypoint for HealthTrack."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.routers.symptoms import router as symptoms_router
from seed import seed_demo_data


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize database tables and optional demo records on startup."""
    Base.metadata.create_all(bind=engine)
    if settings.SEED_DEMO_DATA:
        with SessionLocal() as db:
            seed_demo_data(db)
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Patient Symptom Tracking System REST API",
    lifespan=lifespan,
)

# Allow the React frontend to communicate with the FastAPI backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError):
    """Return clear, user-friendly HTTP 422 validation error responses."""
    formatted_errors = []
    messages = []
    for err in exc.errors():
        field = ".".join(str(loc) for loc in err.get("loc", []) if loc != "body")
        raw_msg = err.get("msg", "Invalid input")
        # Strip Pydantic's "Value error, " prefix for cleaner display
        clean_msg = raw_msg.removeprefix("Value error, ").strip()
        formatted_errors.append({"field": field or "request", "message": clean_msg})
        messages.append(f"{field}: {clean_msg}" if field else clean_msg)

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": "; ".join(messages) if messages else "Invalid request payload.",
            "errors": formatted_errors,
        },
    )


@app.get("/api/health", tags=["Health"])
def health_check():
    """Simple health check endpoint for monitoring and integration tests."""
    return {"status": "ok", "service": settings.APP_NAME}


app.include_router(symptoms_router)
