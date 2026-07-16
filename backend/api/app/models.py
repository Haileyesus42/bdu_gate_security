import datetime
import enum

from sqlalchemy import DateTime, Enum, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


def _utcnow() -> datetime.datetime:
    return datetime.datetime.now(datetime.timezone.utc)


class Gatekeeper(Base):
    __tablename__ = "gatekeepers"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str] = mapped_column(String)
    gate_station: Mapped[str] = mapped_column(String)
    on_duty: Mapped[bool] = mapped_column(default=False)
    shift_started_at: Mapped[datetime.datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    pin_hash: Mapped[str] = mapped_column(String)


class Student(Base):
    __tablename__ = "students"

    student_id: Mapped[str] = mapped_column(String, primary_key=True)
    full_name: Mapped[str] = mapped_column(String)
    department: Mapped[str] = mapped_column(String)
    registered_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)

    laptops: Mapped[list["Laptop"]] = relationship(back_populates="student")


class Laptop(Base):
    __tablename__ = "laptops"

    serial_number: Mapped[str] = mapped_column(String, primary_key=True)
    brand: Mapped[str] = mapped_column(String)
    model: Mapped[str] = mapped_column(String)
    student_id: Mapped[str] = mapped_column(ForeignKey("students.student_id"))
    updated_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)

    student: Mapped["Student"] = relationship(back_populates="laptops")


class ScanResult(str, enum.Enum):
    verified = "verified"
    mismatch = "mismatch"


class ScanEvent(Base):
    __tablename__ = "scan_events"

    # Client-generated UUID (ARCHITECTURE.md §3) — doubles as the idempotency key for
    # POST /scans/batch, so retried offline-queue submissions don't double-insert.
    id: Mapped[str] = mapped_column(String, primary_key=True)
    student_id: Mapped[str] = mapped_column(ForeignKey("students.student_id"))
    laptop_serial: Mapped[str] = mapped_column(String)
    result: Mapped[ScanResult] = mapped_column(Enum(ScanResult))
    scanned_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True))
    gatekeeper_id: Mapped[str] = mapped_column(ForeignKey("gatekeepers.id"))
    gate_station: Mapped[str] = mapped_column(String)
    synced_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
