"""Create the first admin account.

Reads the credentials from the environment so no password is committed:

    ADMIN_OFFICER_ID=admin ADMIN_PASSWORD='...' python -m app.scripts.create_admin

Usage: python -m app.scripts.create_admin
"""

from __future__ import annotations

import os
import sys

from app.database import SessionLocal, init_db
from app.models import AuthUser, Officer, Role, UserRole
from app.security import hash_password


def create_admin() -> int:
    officer_id = os.getenv("ADMIN_OFFICER_ID", "admin")
    password = os.getenv("ADMIN_PASSWORD")

    if not password:
        print(
            "ADMIN_PASSWORD is not set. Run:\n"
            "  ADMIN_PASSWORD='choose-a-strong-password' python -m app.scripts.create_admin",
            file=sys.stderr,
        )
        return 1

    init_db()
    db = SessionLocal()
    try:
        officer = db.query(Officer).filter(Officer.government_officer_id == officer_id).first()
        if officer is None:
            officer = Officer(
                government_officer_id=officer_id,
                full_name=os.getenv("ADMIN_FULL_NAME", "System Administrator"),
                national_id=os.getenv("ADMIN_NATIONAL_ID", "00000000000000"),
                rank=os.getenv("ADMIN_RANK", "Admin"),
                department=os.getenv("ADMIN_DEPARTMENT", "IT"),
                email=os.getenv("ADMIN_EMAIL", "admin@intelliguard.local"),
                phone=os.getenv("ADMIN_PHONE", "01000000000"),
                status="active",
            )
            db.add(officer)
            db.commit()
            db.refresh(officer)

        user = db.query(AuthUser).filter(AuthUser.username == officer_id).first()
        if user is None:
            user = AuthUser(
                officer_id=officer.id,
                username=officer_id,
                password_hash=hash_password(password),
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            user.password_hash = hash_password(password)
            db.commit()

        admin_role = db.query(Role).filter(Role.name == "admin").first()
        if admin_role is not None:
            link = db.query(UserRole).filter(UserRole.user_id == user.id).first()
            if link is None:
                db.add(UserRole(user_id=user.id, role_id=admin_role.id))
            else:
                link.role_id = admin_role.id
            if officer.role_id != admin_role.id:
                officer.role_id = admin_role.id
            db.commit()

        print(f"Admin ready. Sign in with officer ID {officer_id!r}.")
        return 0
    finally:
        db.close()


if __name__ == "__main__":
    raise SystemExit(create_admin())
