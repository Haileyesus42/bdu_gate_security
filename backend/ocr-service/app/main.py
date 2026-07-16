import logging

from fastapi import FastAPI, File, HTTPException, UploadFile
from pydantic import BaseModel

from .config import CONFIDENCE_THRESHOLD, get_engine_name
from .engine import MockEngine, OcrEngine, PaddleOcrVlEngine

logger = logging.getLogger("ocr-service")

app = FastAPI(title="BIT Hardware Verification — OCR Service")

_engine: OcrEngine | None = None


def get_engine() -> OcrEngine:
    global _engine
    if _engine is None:
        name = get_engine_name()
        if name == "paddleocr-vl":
            logger.info("Loading PaddleOCR-VL engine (this downloads model weights on first run)")
            _engine = PaddleOcrVlEngine()
        elif name == "mock":
            _engine = MockEngine()
        else:
            raise RuntimeError(f"Unknown OCR_ENGINE '{name}', expected 'paddleocr-vl' or 'mock'")
    return _engine


class RecognizeResponse(BaseModel):
    serialNumber: str | None
    confidence: float
    rawText: str
    belowConfidenceThreshold: bool


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "engine": get_engine_name()}


@app.post("/recognize", response_model=RecognizeResponse)
async def recognize(image: UploadFile = File(...)) -> RecognizeResponse:
    image_bytes = await image.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Empty image upload")

    engine = get_engine()
    result = engine.recognize(image_bytes)

    return RecognizeResponse(
        serialNumber=result.serial_number,
        confidence=result.confidence,
        rawText=result.raw_text,
        belowConfidenceThreshold=result.confidence < CONFIDENCE_THRESHOLD,
    )
