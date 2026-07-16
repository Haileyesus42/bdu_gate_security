from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from . import models
from .db import get_db
from .security import InvalidToken, decode_token

__all__ = ["get_db"]

_bearer = HTTPBearer()


def get_current_gatekeeper(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
    db: Session = Depends(get_db),
) -> models.Gatekeeper:
    try:
        gatekeeper_id = decode_token(credentials.credentials, expected_type="access")
    except InvalidToken as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc

    gatekeeper = db.get(models.Gatekeeper, gatekeeper_id)
    if gatekeeper is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unknown gatekeeper")
    return gatekeeper
