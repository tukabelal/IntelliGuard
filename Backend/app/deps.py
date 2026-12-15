"""Shared FastAPI dependencies: authentication and role checks."""

from __future__ import annotations

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AuthUser, Role, UserRole
from app.security import TokenError, decode_access_token

# `auto_error=False` lets a request fall back to the `?token=` query parameter,
# which the download links in the UI use.
bearer_scheme = HTTPBearer(auto_error=False)


def get_token(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> str:
    """Read the bearer token from the Authorization header or `?token=`."""
    if credentials and credentials.credentials:
        return credentials.credentials
    token = request.query_params.get("token")
    if token:
        return token
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")


def get_current_user(token: str = Depends(get_token), db: Session = Depends(get_db)) -> AuthUser:
    """Resolve the signed-in user, or fail with 401."""
    try:
        payload = decode_access_token(token)
    except TokenError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc

    user_id = payload.get("user_id")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    user = db.get(AuthUser, user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


def role_name(db: Session, user: AuthUser) -> str:
    """Return the user's role as stored in the database."""
    role = (
        db.query(Role)
        .join(UserRole, UserRole.role_id == Role.id)
        .filter(UserRole.user_id == user.id)
        .first()
    )
    return role.name if role else "viewer"


def require_roles(*allowed: str):
    """Dependency factory: allow only the given role names."""

    def _checker(
        user: AuthUser = Depends(get_current_user), db: Session = Depends(get_db)
    ) -> AuthUser:
        if role_name(db, user) not in allowed:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
        return user

    return _checker


require_admin = require_roles("admin")
require_reader = require_roles("admin", "viewer")
