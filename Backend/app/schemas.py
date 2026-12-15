"""Pydantic schemas: the request and response shapes of the API."""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# ---------------------------------------------------------------- officers --
class OfficerBase(BaseModel):
    government_officer_id: str
    full_name: str
    national_id: str
    rank: str | None = None
    department: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    status: str | None = "active"
    role_id: int | None = None


class OfficerCreate(OfficerBase):
    """Payload for creating an officer, with an optional initial password."""

    password: str | None = Field(default=None, min_length=6, max_length=72)


class OfficerUpdate(OfficerBase):
    """Same shape as create; the password is changed from Settings instead."""


class OfficerOut(OfficerBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


# ------------------------------------------------------------------- auth --
class LoginRequest(BaseModel):
    government_officer_id: str
    password: str


class LoginResponse(BaseModel):
    message: str
    user_id: int
    officer_id: int
    role: str
    token: str


class CurrentUserOut(BaseModel):
    user_id: int
    officer_id: int
    username: str
    full_name: str
    role: str


class PasswordChangeRequest(BaseModel):
    old_password: str
    new_password: str = Field(min_length=6, max_length=72)


# ---------------------------------------------------------------- suspects --
class MediaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    path_or_url: str
    type: str


class SuspectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    national_id: str
    date_of_birth: str | None = None
    address: str | None = None
    notes: str | None = None


class SuspectDetail(SuspectOut):
    media: list[MediaOut] = []


class SuspectSaved(BaseModel):
    message: str
    id: int
    full_name: str
    national_id: str
    date_of_birth: str | None = None
    address: str | None = None
    notes: str | None = None


# --------------------------------------------------------------- detection --
class DetectionMatch(BaseModel):
    suspect_id: int
    full_name: str
    national_id: str
    notes: str | None = None
    similarity: str
    media: list[MediaOut] = []


class DetectionResult(BaseModel):
    faces_detected: int
    matches: list[DetectionMatch] = []


# ----------------------------------------------------------- database view --
class DatabaseView(BaseModel):
    suspects: list[SuspectOut]
    officers: list[dict] = []


class MessageResponse(BaseModel):
    message: str
