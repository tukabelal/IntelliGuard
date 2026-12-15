"""SQLAlchemy models.

Tables: officers (police users), auth_users (login credentials), roles and
user_roles (authorisation), suspects, media_files (images/videos for a suspect)
and face_embeddings (one FaceNet vector per detected face).
"""

from __future__ import annotations

from sqlalchemy import (
    TIMESTAMP,
    Column,
    Enum,
    ForeignKey,
    Integer,
    LargeBinary,
    String,
    func,
)
from sqlalchemy.orm import relationship

from app.database import Base


class Officer(Base):
    """A police officer who can sign in to the system."""

    __tablename__ = "officers"

    id = Column(Integer, primary_key=True, index=True)
    government_officer_id = Column(String(30), unique=True, nullable=False)
    full_name = Column(String(120), nullable=False)
    national_id = Column(String(20), unique=True, nullable=False)
    rank = Column(String(50))
    department = Column(String(100))
    email = Column(String(150), unique=True)
    phone = Column(String(20))
    status = Column(Enum("active", "inactive", "suspended", "retired"), default="active")
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    auth_user = relationship(
        "AuthUser",
        back_populates="officer",
        uselist=False,
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    role = relationship("Role", foreign_keys=[role_id])


class AuthUser(Base):
    """Login credentials for an officer."""

    __tablename__ = "auth_users"

    id = Column(Integer, primary_key=True, index=True)
    officer_id = Column(Integer, ForeignKey("officers.id", ondelete="CASCADE"), nullable=False)
    username = Column(String(60), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    mfa_enabled = Column(Integer, default=0)
    last_login_at = Column(TIMESTAMP, nullable=True)
    is_locked = Column(Integer, default=0)
    created_at = Column(TIMESTAMP, server_default=func.now())

    officer = relationship("Officer", back_populates="auth_user")
    roles = relationship("UserRole", back_populates="user", cascade="all, delete-orphan")


class Role(Base):
    """A named role, for example `admin` or `viewer`."""

    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False)
    description = Column(String(255), nullable=True)

    users = relationship("UserRole", back_populates="role")


class UserRole(Base):
    """Which role a login has."""

    __tablename__ = "user_roles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("auth_users.id", ondelete="CASCADE"))
    role_id = Column(Integer, ForeignKey("roles.id"))

    role = relationship("Role", back_populates="users")
    user = relationship("AuthUser", back_populates="roles")


class Suspect(Base):
    """A person on file, with the media and face vectors used to find them."""

    __tablename__ = "suspects"

    id = Column(Integer, primary_key=True, index=True)
    national_id = Column(String(20), unique=True, nullable=False)
    full_name = Column(String(100), nullable=False)
    date_of_birth = Column(String(30), nullable=True)
    address = Column(String(200), nullable=True)
    notes = Column(String(500), nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    embeddings = relationship(
        "FaceEmbedding", back_populates="suspect", cascade="all, delete-orphan"
    )
    media = relationship("MediaFile", back_populates="suspect", cascade="all, delete-orphan")


class MediaFile(Base):
    """An image or video stored for a suspect."""

    __tablename__ = "media_files"

    id = Column(Integer, primary_key=True, index=True)
    suspect_id = Column(Integer, ForeignKey("suspects.id"), nullable=False)
    type = Column(Enum("image", "video"), nullable=False)
    path_or_url = Column(String(255), nullable=False)
    extra_metadata = Column(String(500), nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())

    suspect = relationship("Suspect", back_populates="media")


class FaceEmbedding(Base):
    """One FaceNet vector, stored as raw float32 bytes."""

    __tablename__ = "face_embeddings"

    id = Column(Integer, primary_key=True, index=True)
    suspect_id = Column(Integer, ForeignKey("suspects.id"), nullable=False)
    embedding_id = Column(String(50), unique=True, nullable=False)
    embedding = Column(LargeBinary, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    suspect = relationship("Suspect", back_populates="embeddings")
