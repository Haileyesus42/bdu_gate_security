import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

from .models import ScanResult


class CamelModel(BaseModel):
    """Base for schemas exposed over the wire — mobile's DTOs (ARCHITECTURE.md §4)
    are camelCase; Python stays snake_case internally."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)


# ---- Gatekeeper / auth ----


class GatekeeperOut(CamelModel):
    id: str
    name: str
    gate_station: str
    on_duty: bool
    shift_started_at: datetime.datetime | None


class LoginRequest(CamelModel):
    gatekeeper_id: str
    pin: str


class TokenPair(CamelModel):
    token: str
    refresh_token: str
    gatekeeper: GatekeeperOut


class RefreshRequest(CamelModel):
    refresh_token: str


class RefreshResponse(CamelModel):
    token: str
    refresh_token: str


class ShiftResponse(CamelModel):
    shift_started_at: datetime.datetime | None


# ---- Roster ----


class StudentOut(CamelModel):
    student_id: str
    full_name: str
    department: str
    registered_at: datetime.datetime


class StudentCreate(CamelModel):
    student_id: str
    full_name: str
    department: str


class LaptopOut(CamelModel):
    serial_number: str
    brand: str
    model: str
    student_id: str


class LaptopCreate(CamelModel):
    serial_number: str
    brand: str
    model: str
    student_id: str


class RosterSyncResponse(CamelModel):
    students: list[StudentOut]
    laptops: list[LaptopOut]
    cursor: str


# ---- Scans ----


class ScanEventIn(CamelModel):
    id: str
    student_id: str
    laptop_serial: str
    result: ScanResult
    scanned_at: datetime.datetime
    gatekeeper_id: str
    gate_station: str


class ScanEventOut(CamelModel):
    id: str
    student_id: str
    laptop_serial: str
    result: ScanResult
    scanned_at: datetime.datetime
    gatekeeper_id: str
    gate_station: str
    synced_at: datetime.datetime | None


class ScanBatchRequest(CamelModel):
    scans: list[ScanEventIn]


class ScanRejection(CamelModel):
    id: str
    reason: str


class ScanBatchResponse(CamelModel):
    accepted: list[str]
    rejected: list[ScanRejection]


class ScanListResponse(CamelModel):
    scans: list[ScanEventOut]
    cursor: str


class ScanSummaryResponse(CamelModel):
    total: int
    matches: int
    mismatches: int


# ---- OCR ----


class OcrSerialResponse(CamelModel):
    serial_number: str | None
    confidence: float
    raw_text: str
    below_confidence_threshold: bool
