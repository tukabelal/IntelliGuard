"""Password hashing and JSON Web Token helpers.

Both live here so there is a single place that knows how a password is stored
and how a token is signed. The routers never touch `bcrypt` or `jwt` directly.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

import bcrypt
import jwt

from app.config import get_settings

# bcrypt only reads the first 72 bytes of a password; truncate deliberately so a
# long password is hashed and verified the same way every time.
MAX_PASSWORD_BYTES = 72


class TokenError(Exception):
    """Raised when a token is missing a claim, malformed or expired."""


def hash_password(password: str) -> str:
    """Return a bcrypt hash for `password`."""
    raw = password.encode("utf-8")[:MAX_PASSWORD_BYTES]
    return bcrypt.hashpw(raw, bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    """Check `password` against a stored bcrypt hash."""
    raw = password.encode("utf-8")[:MAX_PASSWORD_BYTES]
    try:
        return bcrypt.checkpw(raw, password_hash.encode("utf-8"))
    except (ValueError, TypeError):
        # A malformed hash in the database should read as "wrong password",
        # not as a 500.
        return False


def create_access_token(user_id: int, role: str) -> str:
    """Sign a short-lived access token for `user_id`."""
    settings = get_settings()
    payload = {
        "user_id": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=settings.jwt_expiry_hours),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> dict[str, Any]:
    """Return the token payload, or raise `TokenError`."""
    settings = get_settings()
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
    except jwt.ExpiredSignatureError as exc:
        raise TokenError("Token expired") from exc
    except jwt.InvalidTokenError as exc:
        raise TokenError("Invalid token") from exc
