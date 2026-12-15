"""Saving uploaded media to disk.

Uploads are stored under a generated name, never the name the client sent, so a
filename such as `../../etc/passwd` cannot escape the upload directory.
"""

from __future__ import annotations

import uuid
from pathlib import Path

ALLOWED_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp", ".mp4", ".mov", ".avi", ".mkv"}


def safe_suffix(filename: str | None) -> str:
    """Return the lowercase extension of `filename`, or "" when unusable."""
    if not filename:
        return ""
    suffix = Path(filename).suffix.lower()
    return suffix if suffix in ALLOWED_SUFFIXES else ""


def save_upload(file_bytes: bytes, filename: str | None, upload_dir: Path) -> str:
    """Write `file_bytes` under `upload_dir` and return the stored file name."""
    upload_dir.mkdir(parents=True, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}{safe_suffix(filename)}"
    (upload_dir / stored_name).write_bytes(file_bytes)
    return stored_name


def remove_upload(stored_name: str, upload_dir: Path) -> None:
    """Delete a stored file if it is still there."""
    target = (upload_dir / stored_name).resolve()
    if target.parent == upload_dir.resolve() and target.exists():
        target.unlink()
