# BIT Hardware Verification

A gate-level verification system for student laptops at Bahir Dar Institute of Technology.

Gatekeepers scan a student ID and photograph a laptop serial; the app confirms in under a second whether that laptop is registered to that student. Verifications work with no network connection — gate stations are field hardware, and a verification that needs the internet is a queue at the gate.

The system is three parts: an offline-first Expo app for gatekeepers, a FastAPI service that owns the roster and audit trail, and a self-hosted OCR service that reads laptop serial numbers from photos.

---

## Contents

- [How it works](#how-it-works)
- [Stack](#stack)
- [Repository layout](#repository-layout)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [HTTP API](#http-api)
- [Offline-first data flow](#offline-first-data-flow)
- [Further documentation](#further-documentation)

---

## How it works

1. **Registration (student).** A student and each of their laptops are recorded against the student ID: serial number, brand, model.
2. **Verification (gatekeeper).** The gatekeeper scans a student ID (barcode) and captures the laptop's serial-number sticker with the camera. The OCR service extracts the serial.
3. **Decision.** If the serial is registered to that student, the scan is recorded as `verified`; otherwise `mismatch` and the device is held.
4. **Sync.** Scans are written to a local SQLite database first and pushed to the server in batches whenever connectivity returns. Each scan carries a client-generated UUID, so a retried batch cannot double-count.

Security is intentionally simple for a gate workflow: the gatekeeper signs in once per shift with an ID and PIN, and holds a short-lived access token plus a refresh token. Scans are append-only events, never editable state.

## Stack

| Layer | Technology |
|---|---|
| Mobile app | Expo 54 (managed), React Native 0.81, Expo Router, TypeScript, Zustand, Drizzle ORM over `expo-sqlite` |
| API | FastAPI, SQLAlchemy 2.0, Pydantic v2, SQLite, JWT, bcrypt PIN hashing |
| OCR | FastAPI service wrapping **PaddleOCR-VL**; a deterministic mock engine is selectable for local development |
| Packaging | Docker Compose for the two backend services, EAS for the app |

## Repository layout

```
backend/
  api/                  FastAPI application
    app/routers/        auth · students · laptops · scans · sync · shifts · ocr
    app/models.py       SQLAlchemy models and the audit schema
    app/seed.py         idempotent demo data
  ocr-service/          PaddleOCR-VL inference service (POST /recognize)
  docker-compose.yml    api + ocr-service, with the mock OCR engine by default
mobile/                 Expo application (offline-first)
  src/app/              Expo Router routes: (auth) · (app) · scan
  src/stores/           Zustand stores: session, roster, scans, drawer
  src/components/       Design-system components and camera UI
ARCHITECTURE.md         Client architecture and API contract
```

## Quick start

### Backend (Docker)

```bash
cd backend
docker compose up --build
# API → http://localhost:8000
# OCR → http://localhost:8100 (mock engine)
```

### Backend (local)

```bash
cd backend/api
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python -m app.seed                 # demo roster + gatekeeper
uvicorn app.main:app --reload      # http://localhost:8000
```

The OCR service runs separately (`cd backend/ocr-service && uvicorn app.main:app --port 8100`). With `OCR_ENGINE=mock` it returns plausible serials without loading the model.

### Mobile app

```bash
cd mobile
npm install
cp .env.example .env               # set EXPO_PUBLIC_API_URL
npx expo start
```

A physical device cannot reach `localhost` — point `EXPO_PUBLIC_API_URL` at your machine's LAN IP, and run the API with `--host 0.0.0.0`.

### Demo credentials

Seeded by `python -m app.seed`: gatekeeper `GK-2024-008`, PIN `123456`.

## Configuration

**API** (`backend/api/.env`)

| Variable | Default | Description |
|---|---|---|
| `BIT_DATABASE_URL` | `sqlite:///./bit_hardware_verification.db` | SQLAlchemy URL; swap for Postgres in production |
| `BIT_JWT_SECRET` | — | Signing key for access and refresh tokens |
| `BIT_ACCESS_TOKEN_MINUTES` | `30` | Access-token lifetime |
| `BIT_REFRESH_TOKEN_DAYS` | `30` | Refresh-token lifetime |
| `BIT_OCR_SERVICE_URL` | `http://127.0.0.1:8100` | OCR service base URL |

**OCR service**

| Variable | Default | Description |
|---|---|---|
| `OCR_ENGINE` | `paddle` | `mock` avoids the PaddlePaddle dependency chain in development |

**Mobile** (`.env`)

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_API_URL` | Base URL of the API, inlined into the bundle at build time |

## HTTP API

Authenticated routes expect `Authorization: Bearer <access token>`.

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/auth/login` | Gatekeeper ID + PIN → token pair |
| `POST` | `/auth/refresh` | Rotate an expired access token |
| `POST` | `/auth/logout` | Revoke the refresh token |
| `POST` | `/shifts/start` · `/shifts/end` | Clock the gatekeeper on and off duty |
| `GET` | `/sync/roster` | Delta roster pull (`?since=<cursor>`) for offline use |
| `POST` | `/students` | Register a student |
| `POST` | `/laptops` | Register a laptop against a student |
| `POST` | `/scans/batch` | Push queued scans (idempotent on the client-supplied UUID) |
| `GET` | `/scans` | Scan history, paginated |
| `GET` | `/scans/summary` | Aggregates for the Home screen |
| `POST` | `/ocr/serial` | Proxies an image to the OCR service and returns the serial |

Schemas are generated by FastAPI and browsable at `/docs` while the server is running.

## Offline-first data flow

The roster is pulled to the device and refreshed on reconnect, so a scan is a local database read rather than a network round-trip. Scans are written locally first and queued in an outbox; a sync engine drains the outbox on app foreground, on reconnect, and on background fetch.

The full screen map, local schema, sync state machine, and conflict policy are documented in [`ARCHITECTURE.md`](ARCHITECTURE.md).

## Further documentation

| Document | Contents |
|---|---|
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Client architecture, screen-to-route map, offline data layer, API contract |
| [`backend/api/.env.example`](backend/api/.env.example) | Every API setting |
| [`mobile/CLAUDE.md`](mobile/CLAUDE.md) | Conventions for the mobile codebase |
