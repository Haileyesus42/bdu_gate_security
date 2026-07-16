import httpx
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from .. import models, schemas
from ..config import settings
from ..deps import get_current_gatekeeper

router = APIRouter(prefix="/ocr", tags=["ocr"])


@router.post("/serial", response_model=schemas.OcrSerialResponse)
async def recognize_serial(
    image: UploadFile = File(...),
    _gatekeeper: models.Gatekeeper = Depends(get_current_gatekeeper),
) -> schemas.OcrSerialResponse:
    """Proxies to the ocr-service (ARCHITECTURE.md §6.1 — PaddleOCR-VLM runs as its
    own service, not embedded here, since it has different infra needs: GPU, model
    weights, its own deploy/scaling story)."""
    image_bytes = await image.read()

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{settings.ocr_service_url}/recognize",
                files={"image": (image.filename or "capture.jpg", image_bytes, image.content_type)},
            )
        response.raise_for_status()
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=f"OCR service unavailable: {exc}"
        ) from exc

    return schemas.OcrSerialResponse.model_validate(response.json())
