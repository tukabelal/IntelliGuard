"""Find which suspects appear in an uploaded photo or video."""

from __future__ import annotations

import logging
import tempfile
from pathlib import Path

import numpy as np
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.deps import require_reader
from app.models import FaceEmbedding, Officer, Suspect
from app.schemas import DetectionMatch, DetectionResult, MediaOut
from app.services.face_recognition import decode_image, recognizer
from app.services.matching import (
    distance_to_similarity,
    embedding_from_bytes,
    l2_normalize,
)

router = APIRouter(prefix="/detect", tags=["Detection"])
logger = logging.getLogger(__name__)

settings = get_settings()


def _match_faces(embeddings: list[np.ndarray], db: Session) -> dict[int, DetectionMatch]:
    """Compare each detected face against every stored vector.

    A face is a match when its euclidean distance is under the configured
    threshold. Only the closest match per suspect is returned.
    """
    stored = db.query(FaceEmbedding).all()
    if not stored:
        return {}

    threshold = settings.face_match_threshold
    best: dict[int, tuple[float, DetectionMatch]] = {}

    for embedding in embeddings:
        probe = l2_normalize(embedding)
        for record in stored:
            candidate = l2_normalize(embedding_from_bytes(record.embedding))
            distance = float(np.linalg.norm(probe - candidate))
            if distance >= threshold:
                continue

            suspect = db.get(Suspect, record.suspect_id)
            if suspect is None:
                continue

            previous = best.get(suspect.id)
            if previous is not None and previous[0] <= distance:
                continue

            best[suspect.id] = (
                distance,
                DetectionMatch(
                    suspect_id=suspect.id,
                    full_name=suspect.full_name,
                    national_id=suspect.national_id,
                    notes=suspect.notes,
                    similarity=f"{distance_to_similarity(distance, threshold)}%",
                    media=[MediaOut.model_validate(m) for m in suspect.media],
                ),
            )

    return {suspect_id: match for suspect_id, (_, match) in best.items()}


@router.post("", include_in_schema=False)
@router.post("/")
async def detect(
    file: UploadFile = File(...),
    _: Officer = Depends(require_reader),
    db: Session = Depends(get_db),
) -> DetectionResult:
    """Detect the faces in an image or video and match them to suspects."""
    content_type = file.content_type or ""
    file_bytes = await file.read()

    if content_type.startswith("image"):
        image = decode_image(file_bytes)
        if image is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid image file"
            )
        embeddings = recognizer.get_embeddings(image)

    elif content_type.startswith("video"):
        suffix = Path(file.filename or "upload.mp4").suffix or ".mp4"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as handle:
            handle.write(file_bytes)
            temporary_path = handle.name
        try:
            embeddings = recognizer.get_video_embeddings(temporary_path, frame_skip=2)
        finally:
            Path(temporary_path).unlink(missing_ok=True)
        if not embeddings:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No face detected in video",
            )

    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Upload an image or a video.",
        )

    matches = _match_faces(embeddings, db)
    logger.info("Detection finished: %s face(s), %s match(es)", len(embeddings), len(matches))
    return DetectionResult(faces_detected=len(embeddings), matches=list(matches.values()))
