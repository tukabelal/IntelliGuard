"""Sign in, read the current user, change password, delete the account."""

from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, role_name
from app.models import AuthUser, Officer
from app.schemas import (
    CurrentUserOut,
    LoginRequest,
    LoginResponse,
    MessageResponse,
    PasswordChangeRequest,
)
from app.security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["Authentication"])
logger = logging.getLogger(__name__)

INVALID_CREDENTIALS = "Invalid ID or password"


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> LoginResponse:
    """Exchange a government officer ID and password for an access token."""
    officer = (
        db.query(Officer)
        .filter(Officer.government_officer_id == payload.government_officer_id)
        .first()
    )
    if officer is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=INVALID_CREDENTIALS)

    user = db.query(AuthUser).filter(AuthUser.officer_id == officer.id).first()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=INVALID_CREDENTIALS)

    if user.is_locked:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is locked. Contact an administrator.",
        )

    role = role_name(db, user)
    logger.info("Login succeeded for officer_id=%s role=%s", officer.id, role)

    return LoginResponse(
        message="Login successful",
        user_id=user.id,
        officer_id=officer.id,
        role=role,
        token=create_access_token(user.id, role),
    )


@router.get("/me", response_model=CurrentUserOut)
def me(user: AuthUser = Depends(get_current_user), db: Session = Depends(get_db)) -> CurrentUserOut:
    """Return the signed-in user, so the UI does not have to decode the token."""
    officer = db.get(Officer, user.officer_id)
    return CurrentUserOut(
        user_id=user.id,
        officer_id=user.officer_id,
        username=user.username,
        full_name=officer.full_name if officer else user.username,
        role=role_name(db, user),
    )


@router.post("/change-password", response_model=MessageResponse)
def change_password(
    payload: PasswordChangeRequest,
    user: AuthUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MessageResponse:
    """Change the signed-in user's password after checking the old one."""
    if not verify_password(payload.old_password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Incorrect old password"
        )

    user.password_hash = hash_password(payload.new_password)
    db.commit()
    return MessageResponse(message="Password updated successfully")


@router.delete("/delete-account", response_model=MessageResponse)
def delete_account(
    user: AuthUser = Depends(get_current_user), db: Session = Depends(get_db)
) -> MessageResponse:
    """Delete the signed-in user together with their officer record."""
    officer = db.get(Officer, user.officer_id)
    db.delete(user)
    if officer is not None:
        db.delete(officer)
    db.commit()
    return MessageResponse(message="Account deleted successfully")
