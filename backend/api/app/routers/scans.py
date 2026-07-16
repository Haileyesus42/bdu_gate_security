import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from .. import models, schemas
from ..deps import get_current_gatekeeper, get_db

router = APIRouter(prefix="/scans", tags=["scans"])


@router.post("/batch", response_model=schemas.ScanBatchResponse)
def submit_scans(
    body: schemas.ScanBatchRequest,
    _gatekeeper: models.Gatekeeper = Depends(get_current_gatekeeper),
    db: Session = Depends(get_db),
) -> schemas.ScanBatchResponse:
    accepted: list[str] = []
    rejected: list[schemas.ScanRejection] = []

    for scan in body.scans:
        # id is the client-generated idempotency key (ARCHITECTURE.md §3) — a scan
        # already on record from a previous sync attempt is a no-op success, not a
        # duplicate error, so retries after a dropped response are safe.
        if db.get(models.ScanEvent, scan.id) is not None:
            accepted.append(scan.id)
            continue

        if db.get(models.Student, scan.student_id) is None:
            rejected.append(schemas.ScanRejection(id=scan.id, reason="Unknown student_id"))
            continue

        db.add(
            models.ScanEvent(
                id=scan.id,
                student_id=scan.student_id,
                laptop_serial=scan.laptop_serial,
                result=scan.result,
                scanned_at=scan.scanned_at,
                gatekeeper_id=scan.gatekeeper_id,
                gate_station=scan.gate_station,
            )
        )
        accepted.append(scan.id)

    db.commit()
    return schemas.ScanBatchResponse(accepted=accepted, rejected=rejected)


@router.get("", response_model=schemas.ScanListResponse)
def list_scans(
    since: datetime.datetime | None = Query(default=None),
    gate_station: str | None = Query(default=None, alias="gateStation"),
    _gatekeeper: models.Gatekeeper = Depends(get_current_gatekeeper),
    db: Session = Depends(get_db),
) -> schemas.ScanListResponse:
    cursor = datetime.datetime.now(datetime.timezone.utc)

    query = db.query(models.ScanEvent)
    if since is not None:
        query = query.filter(models.ScanEvent.synced_at > since)
    if gate_station is not None:
        query = query.filter(models.ScanEvent.gate_station == gate_station)

    scans = query.order_by(models.ScanEvent.synced_at).all()
    return schemas.ScanListResponse(
        scans=[schemas.ScanEventOut.model_validate(s) for s in scans],
        cursor=cursor.isoformat(),
    )


@router.get("/summary", response_model=schemas.ScanSummaryResponse)
def scan_summary(
    gatekeeper_id: str | None = Query(default=None, alias="gatekeeperId"),
    date: datetime.date | None = Query(default=None),
    _gatekeeper: models.Gatekeeper = Depends(get_current_gatekeeper),
    db: Session = Depends(get_db),
) -> schemas.ScanSummaryResponse:
    query = db.query(models.ScanEvent)
    if gatekeeper_id is not None:
        query = query.filter(models.ScanEvent.gatekeeper_id == gatekeeper_id)
    if date is not None:
        start = datetime.datetime.combine(date, datetime.time.min, tzinfo=datetime.timezone.utc)
        end = start + datetime.timedelta(days=1)
        query = query.filter(models.ScanEvent.scanned_at >= start, models.ScanEvent.scanned_at < end)

    scans = query.all()
    matches = sum(1 for s in scans if s.result == models.ScanResult.verified)
    return schemas.ScanSummaryResponse(total=len(scans), matches=matches, mismatches=len(scans) - matches)
