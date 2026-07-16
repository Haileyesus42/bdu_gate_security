"""Dev/demo seed data. Idempotent — safe to run repeatedly.

Scan timestamps are computed relative to "now" at seed time (not a fixed past
date) so the Home screen's "today" stats and recent-activity list always look
current, however long it's been since the last reseed.

Usage: python -m app.seed
"""

import datetime

from . import models
from .db import Base, SessionLocal, engine
from .security import hash_pin

GATEKEEPER_PIN = "123456"  # matches mobile's documented dev quick sign-in credentials


def run() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.get(models.Gatekeeper, "GK-2024-008") is None:
            db.add(
                models.Gatekeeper(
                    id="GK-2024-008",
                    name="Haile Yesus Mengistu",
                    gate_station="Gate 1",
                    on_duty=True,
                    shift_started_at=datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=3, minutes=21),
                    pin_hash=hash_pin(GATEKEEPER_PIN),
                )
            )

        students = [
            ("BIT2024001", "Mekdes Tesfaye", "Computer science"),
            ("BIT2023001", "John Doe", "Computer science"),
            ("BIT2023045", "Jane Smith", "IT"),
            ("BIT2023012", "Robert Johnson", "SWE"),
            ("BIT2023087", "Sarah Williams", "Cyber"),
            ("BIT2023019", "Daniel Bekele", "SWE"),
            ("BIT2023033", "Yonas Alemu", "Computer science"),
            ("BIT2023056", "Liya Girma", "IT"),
            ("BIT2023071", "Marcus Chen", "SWE"),
            ("BIT2023098", "Priya Patel", "Cyber"),
        ]
        for student_id, full_name, department in students:
            if db.get(models.Student, student_id) is None:
                db.add(models.Student(student_id=student_id, full_name=full_name, department=department))

        laptops = [
            ("SN-LTP2024002", "Dell", "XPS 13", "BIT2024001"),
            ("SN-ABC123XYZ", "Dell", "XPS 13", "BIT2023001"),
            ("SN-DEF456UVW", "HP", "EliteBook 840", "BIT2023045"),
            ("SN-GHI789RST", "Lenovo", "ThinkPad T14", "BIT2023012"),
            ("SN-JKL012MNO", "Apple", "MacBook Air M2", "BIT2023087"),
            ("SN-PQR890STU", "Dell", "Latitude 7420", "BIT2023019"),
            ("SN-STU456ABC", "Lenovo", "ThinkPad X1", "BIT2023033"),
            ("SN-VWX789DEF", "HP", "Spectre x360", "BIT2023056"),
            ("SN-YZA012GHI", "Apple", "MacBook Pro 14", "BIT2023071"),
            ("SN-BCD345JKL", "Dell", "Inspiron 15", "BIT2023098"),
        ]
        for serial, brand, model, student_id in laptops:
            if db.get(models.Laptop, serial) is None:
                db.add(models.Laptop(serial_number=serial, brand=brand, model=model, student_id=student_id))

        db.commit()

        now = datetime.datetime.now(datetime.timezone.utc)
        # (id, student, serial actually scanned, result, minutes ago) — a couple of
        # mismatches use a serial that doesn't match the student's registered
        # laptop, same as a real gate catching a swapped/wrong device would.
        scans = [
            ("sc-1", "BIT2023001", "SN-ABC123XYZ", models.ScanResult.verified, 12),
            ("sc-2", "BIT2023045", "SN-DEF456UVW", models.ScanResult.mismatch, 27),
            ("sc-3", "BIT2023012", "SN-GHI789RST", models.ScanResult.verified, 41),
            ("sc-4", "BIT2023087", "SN-JKL012MNO", models.ScanResult.verified, 58),
            ("sc-5", "BIT2023019", "SN-PQR890STU", models.ScanResult.verified, 74),
            ("sc-6", "BIT2024001", "SN-LTP2024002", models.ScanResult.verified, 96),
            ("sc-7", "BIT2023033", "SN-STU456ABC", models.ScanResult.verified, 120),
            ("sc-8", "BIT2023056", "SN-JKL012MNO", models.ScanResult.mismatch, 145),
            ("sc-9", "BIT2023071", "SN-YZA012GHI", models.ScanResult.verified, 168),
            ("sc-10", "BIT2023098", "SN-BCD345JKL", models.ScanResult.verified, 190),
        ]
        for scan_id, student_id, serial, result, minutes_ago in scans:
            # Upsert, not skip-if-exists: these fixed demo IDs should have their
            # timestamps refreshed to stay "recent" every time the seed re-runs,
            # unlike students/laptops/gatekeeper where existing data should stick.
            scan = db.get(models.ScanEvent, scan_id)
            scanned_at = now - datetime.timedelta(minutes=minutes_ago)
            if scan is None:
                db.add(
                    models.ScanEvent(
                        id=scan_id,
                        student_id=student_id,
                        laptop_serial=serial,
                        result=result,
                        scanned_at=scanned_at,
                        gatekeeper_id="GK-2024-008",
                        gate_station="Gate 1",
                    )
                )
            else:
                scan.scanned_at = scanned_at
                scan.result = result
        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    run()
    print("Seed complete.")
