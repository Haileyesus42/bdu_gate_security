from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import models, schemas
from ..deps import get_current_gatekeeper, get_db

router = APIRouter(prefix="/laptops", tags=["laptops"])


@router.post("", response_model=schemas.LaptopOut, status_code=201)
def create_laptop(
    body: schemas.LaptopCreate,
    _gatekeeper: models.Gatekeeper = Depends(get_current_gatekeeper),
    db: Session = Depends(get_db),
) -> schemas.LaptopOut:
    student_id = body.student_id.strip().upper()
    if db.get(models.Student, student_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")

    serial = body.serial_number.strip().upper()
    laptop = db.get(models.Laptop, serial)
    if laptop is None:
        laptop = models.Laptop(serial_number=serial, brand=body.brand, model=body.model, student_id=student_id)
        db.add(laptop)
    else:
        laptop.brand = body.brand
        laptop.model = body.model
        laptop.student_id = student_id
    db.commit()
    db.refresh(laptop)
    return schemas.LaptopOut.model_validate(laptop)
