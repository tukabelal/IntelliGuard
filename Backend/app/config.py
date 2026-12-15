"""Application settings.

Every value comes from the environment, with a development-friendly default so
`uvicorn app.main:app --reload` works on a fresh clone. Nothing secret is
hard-coded: the JWT secret and the database URL are supplied by the operator
(see `.env.example`).
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DEV_JWT_SECRET = "dev-only-insecure-secret-change-me-in-production"


def _csv(value: str) -> tuple[str, ...]:
    """Turn "a, b ,c" into ("a", "b", "c")."""
    return tuple(item.strip() for item in value.split(",") if item.strip())


@dataclass(frozen=True)
class Settings:
    """Runtime configuration for the API."""

    database_url: str
    jwt_secret: str
    jwt_algorithm: str
    jwt_expiry_hours: int
    upload_dir: Path
    face_match_threshold: float
    cors_origins: tuple[str, ...]

    @property
    def jwt_secret_is_default(self) -> bool:
        """True while the development secret is still in use."""
        return self.jwt_secret == DEV_JWT_SECRET


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Build the settings once and reuse them for the life of the process."""
    return Settings(
        database_url=os.getenv("DATABASE_URL", "mysql+pymysql://root:@localhost:3306/intelliguard"),
        jwt_secret=os.getenv("JWT_SECRET", DEV_JWT_SECRET),
        jwt_algorithm="HS256",
        jwt_expiry_hours=int(os.getenv("JWT_EXPIRY_HOURS", "2")),
        upload_dir=Path(os.getenv("UPLOAD_DIR", str(BASE_DIR / "uploads"))),
        face_match_threshold=float(os.getenv("FACE_MATCH_THRESHOLD", "0.6")),
        cors_origins=_csv(
            os.getenv(
                "CORS_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
            )
        ),
    )
