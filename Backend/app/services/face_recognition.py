"""Face detection and embedding with MTCNN + FaceNet.

The two models are heavy (TensorFlow and several hundred MB of weights), and
OpenCV is only needed once a file is actually processed, so all three are
loaded on first use. That keeps the API, the tests and the docs importable on a
machine that has no model weights.
"""

from __future__ import annotations

import logging
from functools import lru_cache
from typing import TYPE_CHECKING

import numpy as np

from app.services.matching import l2_normalize

if TYPE_CHECKING:  # pragma: no cover - typing only
    from keras_facenet import FaceNet
    from mtcnn import MTCNN

logger = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def _detector() -> MTCNN:
    from mtcnn import MTCNN

    logger.info("Loading MTCNN face detector")
    return MTCNN()


@lru_cache(maxsize=1)
def _embedder() -> FaceNet:
    from keras_facenet import FaceNet

    logger.info("Loading FaceNet embedder")
    return FaceNet()


def decode_image(file_bytes: bytes) -> np.ndarray | None:
    """Decode uploaded bytes into a BGR image, or None when it is not an image."""
    import cv2  # imported here so the module loads without OpenCV

    buffer = np.frombuffer(file_bytes, np.uint8)
    return cv2.imdecode(buffer, cv2.IMREAD_COLOR)


class FaceRecognizer:
    """Turns an image or a video into normalised face embeddings."""

    def get_embeddings(self, image: np.ndarray) -> list[np.ndarray]:
        """Return one 512-d unit vector per face found in `image`."""
        import cv2  # imported here so the module loads without OpenCV

        if image is None:
            return []

        rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        faces = _detector().detect_faces(rgb)

        embeddings: list[np.ndarray] = []
        for face in faces:
            x, y, width, height = face["box"]
            x, y = max(0, x), max(0, y)
            crop = rgb[y : y + height, x : x + width]
            if crop.size == 0:
                continue
            vector = _embedder().embeddings([crop])[0]
            embeddings.append(l2_normalize(vector))

        if not embeddings:
            logger.info("No face detected in image")
        return embeddings

    def get_video_embeddings(self, video_path: str, frame_skip: int = 5) -> list[np.ndarray]:
        """Sample every `frame_skip`-th frame of a video and embed the faces."""
        import cv2  # imported here so the module loads without OpenCV

        capture = cv2.VideoCapture(video_path)
        if not capture.isOpened():
            logger.warning("Could not open video %s", video_path)
            return []

        embeddings: list[np.ndarray] = []
        frame_number = 0
        try:
            while True:
                ok, frame = capture.read()
                if not ok:
                    break
                frame_number += 1
                if frame_number % frame_skip:
                    continue
                embeddings.extend(self.get_embeddings(frame))
        finally:
            capture.release()

        if not embeddings:
            logger.info("No face detected in video %s", video_path)
        return embeddings


recognizer = FaceRecognizer()
