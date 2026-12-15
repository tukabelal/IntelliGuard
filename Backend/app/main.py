"""IntelliGuard API.

Run it with:
    uvicorn app.main:app --reload
Interactive docs are then at http://127.0.0.1:8000/docs.
"""

from __future__ import annotations

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import get_settings
from app.database import init_db
from app.routers import auth, database_view, detection, officers, suspects

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)

settings = get_settings()
settings.upload_dir.mkdir(parents=True, exist_ok=True)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    """Prepare the upload folder and the database before serving requests."""
    if settings.jwt_secret_is_default:
        logger.warning(
            "JWT_SECRET is not set: using the development secret. Set it before "
            "exposing this API to anyone else."
        )
    try:
        init_db()
    except Exception:  # noqa: BLE001 - the API still serves its docs without a DB
        logger.exception(
            "Could not reach the database at startup. Check DATABASE_URL; the "
            "endpoints that need data will fail until it is fixed."
        )
    yield


app = FastAPI(
    title="IntelliGuard API",
    version="1.0.0",
    summary="Face-recognition suspect search for law-enforcement records.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(suspects.router)
app.include_router(officers.router)
app.include_router(database_view.router)
app.include_router(detection.router)

app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")


@app.get("/health", tags=["System"])
def health() -> dict[str, str]:
    """Liveness probe."""
    return {"status": "ok"}
