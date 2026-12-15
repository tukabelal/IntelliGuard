"""The distance-to-similarity maths used by the detection endpoint.

Kept free of OpenCV and TensorFlow so it can be unit-tested without the model
weights: the numbers a user sees ("87.4% match") come from this module alone.
"""

from __future__ import annotations

import numpy as np


def l2_normalize(vector: np.ndarray) -> np.ndarray:
    """Scale a vector to unit length (FaceNet vectors are compared this way)."""
    norm = np.linalg.norm(vector)
    if norm == 0:
        return vector
    return vector / norm


def distance_to_similarity(distance: float, threshold: float) -> float:
    """Map a euclidean distance to a 0-100 similarity percentage.

    A distance of 0 is a perfect match (100%); a distance at or beyond
    `threshold` counts as no match (0%). Anything in between is linear, so the
    number is monotonic and easy to explain in the UI.
    """
    if threshold <= 0:
        raise ValueError("threshold must be greater than zero")
    if distance <= 0:
        return 100.0
    if distance >= threshold:
        return 0.0
    return round((1.0 - distance / threshold) * 100, 1)


def embedding_from_bytes(raw: bytes) -> np.ndarray:
    """Rebuild a stored float32 vector."""
    return np.frombuffer(raw, dtype="float32")


def embedding_to_bytes(vector: np.ndarray) -> bytes:
    """Serialise a vector for the `face_embeddings.embedding` column."""
    return np.asarray(vector, dtype="float32").tobytes()
