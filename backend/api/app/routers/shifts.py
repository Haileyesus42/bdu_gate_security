import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models, schemas
from ..deps import get_current_gatekeeper, get_db

router = APIRouter(prefix="/shifts", tags=["shifts"])


@router.post("/start", response_model=schemas.ShiftResponse)
def start_shift(
    gatekeeper: models.Gatekeeper = Depends(get_current_gatekeeper),
    db: Session = Depends(get_db),
) -> schemas.ShiftResponse:
    gatekeeper.on_duty = True
    gatekeeper.shift_started_at = datetime.datetime.now(datetime.timezone.utc)
    db.commit()
    return schemas.ShiftResponse(shift_started_at=gatekeeper.shift_started_at)


@router.post("/end", response_model=schemas.ShiftResponse)
def end_shift(
    gatekeeper: models.Gatekeeper = Depends(get_current_gatekeeper),
    db: Session = Depends(get_db),
) -> schemas.ShiftResponse:
    gatekeeper.on_duty = False
    gatekeeper.shift_started_at = None
    db.commit()
    return schemas.ShiftResponse(shift_started_at=None)
