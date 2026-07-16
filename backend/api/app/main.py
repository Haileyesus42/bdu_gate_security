from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models  # noqa: F401 (import registers ORM classes on Base before create_all)
from .db import Base, engine
from .routers import auth, laptops, ocr, scans, shifts, students, sync

app = FastAPI(title="BIT Hardware Verification API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in (auth.router, shifts.router, sync.router, students.router, laptops.router, scans.router, ocr.router):
    app.include_router(router)


@app.on_event("startup")
def on_startup() -> None:
    # Dev-stage schema management: create_all against SQLite. Swap for Alembic
    # migrations once the schema stabilizes and a real Postgres deployment exists.
    Base.metadata.create_all(bind=engine)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}
