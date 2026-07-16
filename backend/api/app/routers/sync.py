import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from .. import models, schemas
from ..deps import get_current_gatekeeper, get_db

router = APIRouter(prefix="/sync", tags=["sync"])


@router.get("/roster", response_model=schemas.RosterSyncResponse)
def sync_roster(
    since: datetime.datetime | None = Query(default=None),
    _gatekeeper: models.Gatekeeper = Depends(get_current_gatekeeper),
    db: Session = Depends(get_db),
) -> schemas.RosterSyncResponse:
    # Cursor is captured before querying so a write landing mid-request is picked up
    # by the *next* sync rather than silently skipped between this cursor and now.
    cursor = datetime.datetime.now(datetime.timezone.utc)

    student_query = db.query(models.Student)
    laptop_query = db.query(models.Laptop)
    if since is not None:
        student_query = student_query.filter(models.Student.updated_at > since)
        laptop_query = laptop_query.filter(models.Laptop.updated_at > since)

    return schemas.RosterSyncResponse(
        students=[schemas.StudentOut.model_validate(s) for s in student_query.all()],
        laptops=[schemas.LaptopOut.model_validate(l) for l in laptop_query.all()],
        cursor=cursor.isoformat(),
    )
