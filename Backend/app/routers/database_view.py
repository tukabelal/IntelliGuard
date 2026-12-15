"""One call that fills the Database screen.

Admins get officers as well as suspects; viewers get suspects only.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import require_reader, role_name
from app.models import AuthUser, Officer, Suspect
from app.schemas import DatabaseView, SuspectOut

router = APIRouter(prefix="/database", tags=["Database"])


@router.get("", response_model=DatabaseView)
def get_database(
    user: AuthUser = Depends(require_reader), db: Session = Depends(get_db)
) -> DatabaseView:
    """Suspects for everyone, officers for admins."""
    suspects = db.query(Suspect).order_by(Suspect.id.desc()).all()

    officers: list[dict] = []
    if role_name(db, user) == "admin":
        officers = [
            {
                "id": officer.id,
                "full_name": officer.full_name,
                "government_officer_id": officer.government_officer_id,
                "department": officer.department,
                "rank": officer.rank,
            }
            for officer in db.query(Officer).order_by(Officer.id.desc()).all()
        ]

    return DatabaseView(
        suspects=[SuspectOut.model_validate(s) for s in suspects], officers=officers
    )
