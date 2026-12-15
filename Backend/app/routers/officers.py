"""Officer records: list, read, create, update, delete.

Reading needs any signed-in role; writing needs `admin`.
"""

from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import require_admin, require_reader
from app.models import AuthUser, Officer, UserRole
from app.schemas import OfficerCreate, OfficerOut, OfficerUpdate
from app.security import hash_password

router = APIRouter(prefix="/officers", tags=["Officers"])
logger = logging.getLogger(__name__)

DUPLICATE_FIELD_MESSAGES = {
    "government_officer_id": "Officer ID already exists.",
    "national_id": "National ID already exists.",
    "email": "Email already exists.",
}


def _duplicate_detail(error: IntegrityError) -> str:
    """Turn a MySQL duplicate-key error into a message the UI can show."""
    message = str(error.orig)
    if "Duplicate entry" not in message:
        return "Database error occurred."
    for field, detail in DUPLICATE_FIELD_MESSAGES.items():
        if field in message:
            return detail
    return "This record already exists."


@router.get("", response_model=list[OfficerOut])
def list_officers(
    _: Officer = Depends(require_reader), db: Session = Depends(get_db)
) -> list[Officer]:
    """Every officer, newest first."""
    return db.query(Officer).order_by(Officer.id.desc()).all()


@router.get("/admins", response_model=list[OfficerOut])
def list_admins(
    _: Officer = Depends(require_reader), db: Session = Depends(get_db)
) -> list[Officer]:
    """Officers holding the admin role."""
    return db.query(Officer).filter(Officer.role_id == 1).all()


@router.get("/{officer_id}", response_model=OfficerOut)
def get_officer(
    officer_id: int,
    _: Officer = Depends(require_reader),
    db: Session = Depends(get_db),
) -> Officer:
    """One officer by id."""
    officer = db.get(Officer, officer_id)
    if officer is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Officer not found")
    return officer


@router.post("", status_code=status.HTTP_201_CREATED)
def create_officer(
    payload: OfficerCreate,
    _: Officer = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    """Create an officer, and a login for them when a password is supplied."""
    officer = Officer(**payload.model_dump(exclude={"password"}))
    try:
        db.add(officer)
        db.commit()
        db.refresh(officer)
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=_duplicate_detail(error)
        ) from error

    if payload.password:
        user = AuthUser(
            officer_id=officer.id,
            username=officer.government_officer_id,
            password_hash=hash_password(payload.password),
        )
        try:
            db.add(user)
            db.commit()
            db.refresh(user)
            if officer.role_id:
                db.add(UserRole(user_id=user.id, role_id=officer.role_id))
                db.commit()
        except IntegrityError as error:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Auth account already exists.",
            ) from error

    return {
        "message": "Officer added successfully",
        "data": OfficerOut.model_validate(officer),
    }


@router.put("/{officer_id}")
def update_officer(
    officer_id: int,
    payload: OfficerUpdate,
    _: Officer = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    """Update an officer's details."""
    officer = db.get(Officer, officer_id)
    if officer is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Officer not found")

    for field, value in payload.model_dump(exclude={"password"}).items():
        setattr(officer, field, value)

    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=_duplicate_detail(error)
        ) from error

    db.refresh(officer)
    return {
        "message": "Officer updated successfully",
        "data": OfficerOut.model_validate(officer),
    }


@router.delete("/{officer_id}")
def delete_officer(
    officer_id: int,
    _: Officer = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    """Delete an officer and their login."""
    officer = db.get(Officer, officer_id)
    if officer is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Officer not found")
    db.delete(officer)
    db.commit()
    return {"message": "Officer deleted successfully"}
