from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import models, schemas
from ..deps import get_current_gatekeeper, get_db
from ..security import (
    InvalidToken,
    create_access_token,
    create_refresh_token,
    decode_token,
    verify_pin,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=schemas.TokenPair)
def login(body: schemas.LoginRequest, db: Session = Depends(get_db)) -> schemas.TokenPair:
    gatekeeper = db.get(models.Gatekeeper, body.gatekeeper_id.strip().upper())
    if gatekeeper is None or not verify_pin(body.pin, gatekeeper.pin_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid gatekeeper ID or PIN")

    return schemas.TokenPair(
        token=create_access_token(gatekeeper.id),
        refresh_token=create_refresh_token(gatekeeper.id),
        gatekeeper=schemas.GatekeeperOut.model_validate(gatekeeper),
    )


@router.post("/refresh", response_model=schemas.RefreshResponse)
def refresh(body: schemas.RefreshRequest, db: Session = Depends(get_db)) -> schemas.RefreshResponse:
    try:
        gatekeeper_id = decode_token(body.refresh_token, expected_type="refresh")
    except InvalidToken as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc

    if db.get(models.Gatekeeper, gatekeeper_id) is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unknown gatekeeper")

    return schemas.RefreshResponse(
        token=create_access_token(gatekeeper_id),
        refresh_token=create_refresh_token(gatekeeper_id),
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(_gatekeeper: models.Gatekeeper = Depends(get_current_gatekeeper)) -> None:
    # Tokens are stateless JWTs with no server-side revocation list yet — logout is a
    # client-side no-op (drop the stored token). Add a blocklist if early revocation
    # (e.g. a lost device) becomes a real requirement.
    return None
