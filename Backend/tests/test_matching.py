"""The distance-to-similarity maths behind the match percentage."""

from __future__ import annotations

import numpy as np
import pytest

from app.services.matching import (
    distance_to_similarity,
    embedding_from_bytes,
    embedding_to_bytes,
    l2_normalize,
)


def test_identical_faces_are_a_hundred_percent():
    assert distance_to_similarity(0.0, 0.6) == 100.0


def test_distance_at_the_threshold_is_no_match():
    assert distance_to_similarity(0.6, 0.6) == 0.0
    assert distance_to_similarity(0.9, 0.6) == 0.0


def test_similarity_decreases_as_distance_grows():
    scores = [distance_to_similarity(d, 0.6) for d in (0.1, 0.3, 0.5)]
    assert scores == sorted(scores, reverse=True)


def test_threshold_must_be_positive():
    with pytest.raises(ValueError):
        distance_to_similarity(0.1, 0)


def test_embeddings_survive_a_database_round_trip():
    vector = np.array([0.1, -0.2, 0.3], dtype="float32")
    restored = embedding_from_bytes(embedding_to_bytes(vector))
    assert np.allclose(vector, restored)


def test_normalising_gives_unit_length_and_survives_a_zero_vector():
    assert pytest.approx(np.linalg.norm(l2_normalize(np.array([3.0, 4.0])))) == 1.0
    assert np.allclose(l2_normalize(np.zeros(3)), np.zeros(3))
