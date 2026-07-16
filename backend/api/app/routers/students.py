from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models, schemas
from ..deps import get_current_gatekeeper, get_db

router = APIRouter(prefix="/students", tags=["students"])


@router.post("", response_model=schemas.StudentOut, status_code=201)
def create_student(
    body: schemas.StudentCreate,
    _gatekeeper: models.Gatekeeper = Depends(get_current_gatekeeper),
    db: Session = Depends(get_db),
) -> schemas.StudentOut:
    student_id = body.student_id.strip().upper()
    student = db.get(models.Student, student_id)
    if student is None:
        student = models.Student(student_id=student_id, full_name=body.full_name, department=body.department)
        db.add(student)
    else:
        # Upsert: registering the same student twice (e.g. two offline gatekeepers)
        # overwrites rather than errors — last write wins, per ARCHITECTURE.md §3.
        student.full_name = body.full_name
        student.department = body.department
    db.commit()
    db.refresh(student)
    return schemas.StudentOut.model_validate(student)
