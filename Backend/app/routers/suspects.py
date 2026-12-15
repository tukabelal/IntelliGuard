"""Suspect records and their media.

Creating, editing and deleting need the `admin` role; reading needs any
signed-in user. Images are stored under a generated name, and the face vector
is computed once on upload and reused by the detection endpoint.
"""

from __future__ import annotations

import logging
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.deps import require_admin, require_reader
from app.models import FaceEmbedding, MediaFile, Officer, Suspect
from app.schemas import MediaOut, SuspectDetail, SuspectOut, SuspectSaved
from app.services.face_recognition import decode_image, recognizer
from app.services.matching import embedding_to_bytes
from app.services.storage import remove_upload, save_upload

router = APIRouter(prefix="/suspects", tags=["Suspects"])
logger = logging.getLogger(__name__)

settings = get_settings()


def _store_face(image_bytes: bytes, suspect_id: int, db: Session) -> None:
    """Compute and store one face vector for a suspect, if a face is present."""
    image = decode_image(image_bytes)
    if image is None:
        logger.warning("Suspect %s: uploaded file is not a readable image", suspect_id)
        return

    embeddings = recognizer.get_embeddings(image)
    if not embeddings:
        logger.info("Suspect %s: no face found in the uploaded image", suspect_id)
        return

    db.add(
        FaceEmbedding(
            suspect_id=suspect_id,
            embedding_id=str(uuid.uuid4()),
            embedding=embedding_to_bytes(embeddings[0]),
        )
    )
    db.commit()


@router.get("", response_model=list[SuspectOut])
def list_suspects(
    _: Officer = Depends(require_reader), db: Session = Depends(get_db)
) -> list[Suspect]:
    """Every suspect on file."""
    return db.query(Suspect).order_by(Suspect.id.desc()).all()


@router.get("/{suspect_id}", response_model=SuspectDetail)
def get_suspect(
    suspect_id: int,
    _: Officer = Depends(require_reader),
    db: Session = Depends(get_db),
) -> dict:
    """One suspect, with their media."""
    suspect = db.get(Suspect, suspect_id)
    if suspect is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Suspect not found")
    return {
        "id": suspect.id,
        "full_name": suspect.full_name,
        "national_id": suspect.national_id,
        "date_of_birth": suspect.date_of_birth,
        "address": suspect.address,
        "notes": suspect.notes,
        "media": [MediaOut.model_validate(m) for m in suspect.media],
    }


@router.post("", response_model=SuspectSaved, status_code=status.HTTP_201_CREATED)
async def create_suspect(
    full_name: str = Form(...),
    national_id: str = Form(...),
    date_of_birth: str | None = Form(None),
    address: str | None = Form(None),
    notes: str | None = Form(None),
    file: UploadFile | None = File(None),
    _: Officer = Depends(require_admin),
    db: Session = Depends(get_db),
) -> SuspectSaved:
    """Create a suspect, optionally storing a photo and its face vector."""
    suspect = Suspect(
        full_name=full_name,
        national_id=national_id,
        date_of_birth=date_of_birth,
        address=address,
        notes=notes,
    )
    try:
        db.add(suspect)
        db.commit()
        db.refresh(suspect)
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="National ID already exists for another suspect.",
        ) from error

    if file is not None:
        image_bytes = await file.read()
        stored_name = save_upload(image_bytes, file.filename, settings.upload_dir)
        db.add(MediaFile(suspect_id=suspect.id, type="image", path_or_url=stored_name))
        db.commit()
        try:
            _store_face(image_bytes, suspect.id, db)
        except Exception:  # noqa: BLE001 - a bad photo must not lose the record
            logger.exception("Suspect %s: face embedding failed", suspect.id)

    return SuspectSaved(
        message="Suspect created successfully",
        id=suspect.id,
        full_name=suspect.full_name,
        national_id=suspect.national_id,
        date_of_birth=suspect.date_of_birth,
        address=suspect.address,
        notes=suspect.notes,
    )


@router.post("/{suspect_id}/media", response_model=MediaOut, status_code=201)
async def add_suspect_media(
    suspect_id: int,
    file: UploadFile = File(...),
    _: Officer = Depends(require_admin),
    db: Session = Depends(get_db),
) -> MediaFile:
    """Attach one more photo or video to an existing suspect."""
    suspect = db.get(Suspect, suspect_id)
    if suspect is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Suspect not found")

    content_type = file.content_type or ""
    media_type = "video" if content_type.startswith("video") else "image"

    file_bytes = await file.read()
    stored_name = save_upload(file_bytes, file.filename, settings.upload_dir)
    media = MediaFile(suspect_id=suspect.id, type=media_type, path_or_url=stored_name)
    db.add(media)
    db.commit()
    db.refresh(media)

    if media_type == "image":
        try:
            _store_face(file_bytes, suspect.id, db)
        except Exception:  # noqa: BLE001
            logger.exception("Suspect %s: face embedding failed", suspect.id)

    return media


@router.put("/{suspect_id}", response_model=SuspectSaved)
async def update_suspect(
    suspect_id: int,
    full_name: str | None = Form(None),
    national_id: str | None = Form(None),
    date_of_birth: str | None = Form(None),
    address: str | None = Form(None),
    notes: str | None = Form(None),
    _: Officer = Depends(require_admin),
    db: Session = Depends(get_db),
) -> SuspectSaved:
    """Update the editable fields of a suspect."""
    suspect = db.get(Suspect, suspect_id)
    if suspect is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Suspect not found")

    for field, value in {
        "full_name": full_name,
        "national_id": national_id,
        "date_of_birth": date_of_birth,
        "address": address,
        "notes": notes,
    }.items():
        if value is not None:
            setattr(suspect, field, value)

    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="National ID already exists for another suspect.",
        ) from error

    db.refresh(suspect)
    return SuspectSaved(
        message="Suspect updated successfully",
        id=suspect.id,
        full_name=suspect.full_name,
        national_id=suspect.national_id,
        date_of_birth=suspect.date_of_birth,
        address=suspect.address,
        notes=suspect.notes,
    )


@router.delete("/{suspect_id}")
def delete_suspect(
    suspect_id: int,
    _: Officer = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    """Delete a suspect, their media rows and the files on disk."""
    suspect = db.get(Suspect, suspect_id)
    if suspect is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Suspect not found")

    stored_files = [media.path_or_url for media in suspect.media]
    db.delete(suspect)  # cascades to media_files and face_embeddings
    db.commit()

    for stored_name in stored_files:
        remove_upload(stored_name, settings.upload_dir)

    return {"message": "Suspect deleted successfully", "id": suspect_id}
