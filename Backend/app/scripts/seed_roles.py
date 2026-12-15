"""Create the two roles the app expects: `admin` and `viewer`.

Usage: python -m app.scripts.seed_roles
"""

from __future__ import annotations

from app.database import SessionLocal, init_db
from app.models import Role

ROLES = (
    (1, "admin", "Full access, including officer records"),
    (2, "viewer", "Read-only access to suspect records"),
)


def seed() -> None:
    init_db()
    db = SessionLocal()
    try:
        for role_id, name, description in ROLES:
            if db.get(Role, role_id) is None:
                db.add(Role(id=role_id, name=name, description=description))
                print(f"Created role {name!r}")
        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
