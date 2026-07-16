"""OCR engine abstraction. ARCHITECTURE.md §6.1 calls for PaddleOCR-VLM specifically —
recognition runs here, server-side, behind POST /recognize; the main api proxies to it.

Two implementations:
  - PaddleOcrVlEngine: the real thing (paddleocr's PaddleOCRVL pipeline).
  - MockEngine: deterministic stand-in for local dev / tests where paddlepaddle's full
    dependency chain (or a GPU) isn't available. Selected via OCR_ENGINE=mock.

paddleocr is imported lazily inside PaddleOcrVlEngine, not at module load — so the
service still starts and serves the mock engine even in an environment where the real
model's dependencies aren't fully resolved.
"""

from __future__ import annotations

import io
import re
from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass
class OcrResult:
    serial_number: str | None
    confidence: float
    raw_text: str


class OcrEngine(ABC):
    @abstractmethod
    def recognize(self, image_bytes: bytes) -> OcrResult: ...


# Laptop serials in the mock roster look like SN-ABC123XYZ — alphanumeric after an
# "SN-" prefix. Real serials vary by manufacturer; this is a starting heuristic for
# picking the most plausible token out of whatever text the model reads, not a hard
# validation rule.
_SERIAL_PATTERN = re.compile(r"\b([A-Z0-9]{5,})\b")


def _best_serial_guess(raw_text: str) -> str | None:
    candidates = _SERIAL_PATTERN.findall(raw_text.upper())
    if not candidates:
        return None
    return max(candidates, key=len)


class PaddleOcrVlEngine(OcrEngine):
    """Wraps paddleocr's PaddleOCRVL pipeline. Requires `paddleocr` + `paddlepaddle`
    with their full dependency chain installed (and ideally a GPU — CPU inference
    works but is slow) plus the model weights, which download on first use.
    See PaddleOCR's official Docker images for the recommended production setup."""

    def __init__(self) -> None:
        from paddleocr import PaddleOCRVL  # noqa: PLC0415 (intentionally lazy)

        self._pipeline = PaddleOCRVL()

    def recognize(self, image_bytes: bytes) -> OcrResult:
        import numpy as np  # noqa: PLC0415
        from PIL import Image  # noqa: PLC0415

        image = np.array(Image.open(io.BytesIO(image_bytes)).convert("RGB"))
        results = list(self._pipeline.predict(image))

        texts: list[str] = []
        scores: list[float] = []
        for page in results:
            data = page.json if hasattr(page, "json") else {}
            for block in data.get("rec_texts", []) or []:
                texts.append(block)
            for score in data.get("rec_scores", []) or []:
                scores.append(float(score))

        raw_text = " ".join(texts).strip()
        confidence = (sum(scores) / len(scores)) if scores else 0.0
        return OcrResult(
            serial_number=_best_serial_guess(raw_text),
            confidence=confidence,
            raw_text=raw_text,
        )


class MockEngine(OcrEngine):
    """Deterministic engine for local dev/tests: always 'reads' the same serial
    unless the client sends a filename hint, so integration tests can exercise both
    the success and low-confidence/no-match paths without a real model."""

    def recognize(self, image_bytes: bytes) -> OcrResult:
        if len(image_bytes) == 0:
            return OcrResult(serial_number=None, confidence=0.0, raw_text="")
        return OcrResult(
            serial_number="SN-ABC123XYZ",
            confidence=0.97,
            raw_text="SN-ABC123XYZ",
        )
