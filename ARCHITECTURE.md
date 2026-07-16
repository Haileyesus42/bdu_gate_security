# BIT Hardware Verification — React Native App Architecture

Client architecture + API contract for the gatekeeper app shown in `app_redesign_v3.html`. Expo (managed), offline-first, no existing backend.

## 1. Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | Expo (managed), Expo Router | File-based routing, EAS Build/Update, no native project to maintain |
| Language | TypeScript (strict) | Matches the typed API contract below |
| Navigation | Expo Router (React Navigation under the hood) | Tabs + stacks map directly to the mockup's screen set |
| Server/cache state | TanStack Query, persisted via `@tanstack/query-async-storage-persister` | Handles retry/backoff, cache invalidation; persistence is what makes reads survive app restarts offline |
| Local state | Zustand | Auth/session, scan-in-progress state |
| Local DB | `expo-sqlite` + Drizzle ORM | Typed schema/migrations; stores the roster + outbox (see §3) |
| Camera / scanning | `expo-camera` (`CameraView`) | Built-in barcode scanning covers the student ID. Laptop serial capture uses `takePictureAsync` — recognition happens server-side, see §6.1 |
| Serial OCR | **PaddleOCR-VLM**, self-hosted inference service | Recognizes laptop serial numbers from the captured photo. Runs server-side, not on-device — see §6.1 for the infra and offline implications |
| Secure storage | `expo-secure-store` | PIN session token, refresh token |
| Networking | `ky` (or plain `fetch`) wrapped in a typed client with an auth interceptor | Small, supports retry/hooks |
| Connectivity | `@react-native-community/netinfo` | Triggers sync engine on reconnect |
| Styling | Theme tokens ported 1:1 from the HTML `:root` vars + `StyleSheet` (or NativeWind if you want Tailwind syntax) | The mockup already defines the full design system — port it, don't redesign it |
| Fonts | `expo-font` + `@expo-google-fonts/sora`, `/inter`, `/ibm-plex-mono` | Matches mockup's Sora/Inter/IBM Plex Mono |
| Crash/error reporting | Sentry (`sentry-expo`) | Gate devices are unattended field hardware — need remote visibility |
| Testing | Jest + React Native Testing Library (unit/component), Maestro (E2E on-device flows) | Maestro handles camera-permission flows better than Detox in Expo managed |
| CI/CD | EAS Build + EAS Update (OTA) + GitHub Actions | Ship fixes to gate devices without app-store review cycles |

## 2. Screen → route map

Derived directly from the 8 mockup screens.

```
app/
  (auth)/
    sign-in.tsx                    # Gatekeeper ID + PIN
  (app)/
    _layout.tsx                    # Bottom tab navigator: Home | Add student | (FAB) | History
    index.tsx                      # Home
    add-student.tsx                # Register student
    history/
      index.tsx                    # History list
      [scanId].tsx                 # History detail
    profile.tsx                    # Profile (opened from header avatar, not a tab)
  scan/
    student.tsx                    # Scan student ID (modal stack, opened from Home action card / FAB)
    laptop.tsx                     # Scan laptop serial (modal stack)
  _layout.tsx                      # Root: auth gate, fonts, query client, theme provider
```

The FAB and the two "Scan student ID" / "Scan laptop serial" action cards on Home both enter the same `scan/` stack — worth confirming with design whether the FAB should open a picker sheet or duplicate one of the two cards (flagged in the mockup review as possible redundancy).

## 3. Data layer — why offline-first changes the shape

The critical design decision: **gate verification must work with zero connectivity**, because that's the whole point of the device (checking a laptop at a gate, potentially in a dead zone). That means the app can't do a network round-trip per scan. Instead:

- **Roster is synced ahead of time, not looked up live.** Students + their registered laptops are pulled into local SQLite on login and refreshed periodically/on-reconnect (`GET /sync/roster?since=<cursor>`, delta-based). Scanning a student ID or laptop serial matches against this **local table**, instantly, online or not.
- **Scans are written locally first, synced later.** Every verification produces a row in a local `scans` table immediately (this is what Home's "recently verified" and the History list read from — always local, never a live fetch). An `outbox` table tracks rows not yet acknowledged by the server.
- **Sync engine** runs on: app foreground, `NetInfo` reconnect event, and a periodic background fetch (`expo-background-fetch`) when available. It: (1) pushes outbox scans in batches with a client-generated idempotency key (UUID per scan, so retries after a dropped response don't double-submit), (2) pulls roster deltas, (3) pulls scan-history deltas from other gatekeepers/devices for cross-device consistency.
- **Conflict handling:** scans are append-only events, not editable state, so there's effectively nothing to merge — the only conflict case is registering the same student/laptop twice while offline on two devices, which the server resolves on push (last-write-wins is fine; surface a "already registered" toast on sync failure rather than silently dropping it).

```
src/
  db/
    schema.ts              # Drizzle schema: students, laptops, scans, outbox, syncCursor
    migrations/
    queries/                # typed read/write helpers per entity
  sync/
    engine.ts               # orchestrates pull-roster / push-outbox / pull-history
    outbox.ts
  api/
    client.ts                # ky instance, auth header injection, 401 refresh
    endpoints/               # one file per resource, typed request/response
    types.ts                 # shared DTOs (see §4)
  stores/
    auth.ts                  # Zustand: session, gatekeeper profile, shift state
    scanSession.ts            # in-progress scan (student matched, awaiting laptop scan)
  features/
    auth/  scan/  roster/  history/  profile/
                              # screen-adjacent hooks/components, one folder per mockup flow
  components/                # Card, StatChip, IdCard, InputField, BottomNav, Sheet — 1:1 with the mockup's CSS components
  theme/
    tokens.ts                 # ports :root CSS vars (--ink, --navy, --accent, --success, --danger, --amber, spacing, radii)
    typography.ts
```

## 4. API contract (to be built alongside)

Entities, from the mockup's fields:

```ts
type Gatekeeper = {
  id: string;              // "GK-2024-008"
  name: string;
  gateStation: string;     // "Gate 1"
  onDuty: boolean;
  shiftStartedAt: string | null; // ISO
};

type Student = {
  studentId: string;       // normalize on one format — mockup mixes "STU-20441" and "BIT2024001", pick one before backend work starts
  fullName: string;
  department: string;
  registeredAt: string;
};

type Laptop = {
  serialNumber: string;
  brand: string;
  model: string;
  studentId: string;       // owner
};

type ScanEvent = {
  id: string;               // client-generated UUID (idempotency key)
  studentId: string;
  laptopSerial: string;
  result: 'verified' | 'mismatch';
  scannedAt: string;
  gatekeeperId: string;
  gateStation: string;
  syncedAt: string | null;  // null while still in local outbox
};
```

Endpoints:

```
POST   /auth/login              { gatekeeperId, pin } -> { token, refreshToken, gatekeeper }
POST   /auth/refresh             { refreshToken } -> { token, refreshToken }
POST   /auth/logout
POST   /shifts/start             -> { shiftStartedAt }
POST   /shifts/end

GET    /sync/roster?since=<cursor>   -> { students: [], laptops: [], cursor }   # delta sync, drives local DB
POST   /students                 { studentId, fullName, department }
POST   /laptops                  { serialNumber, brand, model, studentId }

POST   /scans/batch              { scans: ScanEvent[] }  -> { accepted: string[], rejected: {id, reason}[] }
GET    /scans?since=<cursor>&gateStation=   -> { scans: ScanEvent[], cursor }   # cross-device history sync
GET    /scans/summary?gatekeeperId=&date=   -> { total, matches, mismatches }   # powers stat rows / profile metrics

POST   /ocr/serial               multipart image  -> { serialNumber: string, confidence: number, rawText: string }
                                  # proxies to the PaddleOCR-VLM inference service, see §6.1
```

Auth: PIN-based login exchanges for a short-lived JWT + refresh token, stored in `expo-secure-store`. Session should auto-lock (return to sign-in) after N minutes idle, since these are shared/left-out gate devices — worth confirming the timeout with whoever owns the security requirements.

## 5. Component mapping (mockup CSS → RN components)

The mockup's CSS classes are already a clean component inventory — port directly rather than re-deriving:

| CSS class | RN component |
|---|---|
| `.card` / `.sectitle` | `<Card>` / `<SectionTitle>` |
| `.inputwrap` + `.field` | `<InputField label icon />` |
| `.btn.primary` / `.btn.ghost` | `<Button variant="primary\|ghost" />` |
| `.idcard` | `<IdCard student />` |
| `.chip.ok` / `.chip.bad` | `<StatusChip result="verified\|mismatch" />` |
| `.statrow` / `.metric` | `<StatRow />` / `<MetricTile />` |
| `.hitem` | `<HistoryListItem />` |
| `.sheet` | bottom sheet — use `@gorhom/bottom-sheet`, matches the mockup's grabber/rounded-top pattern |
| `.viewfinder` + `.frame` | `<ScannerOverlay>` wrapping `CameraView` |
| `.bottomnav` + `.fab` | Expo Router tab bar, custom `tabBar` render for the center FAB |

## 6. Open questions before implementation starts

### 6.1 Serial number OCR — PaddleOCR-VLM (resolved)

Laptop serial capture uses **PaddleOCR-VLM** for recognition. Since it's a VLM-based model, this runs as a **server-side inference service**, not on-device — that changes a few things from the generic OCR options previously listed:

- **No custom dev client needed for camera work.** The app just captures a photo with `expo-camera`'s `takePictureAsync` and uploads it — no `react-native-vision-camera` frame processors, no native ML dependency in the app itself. Plain Expo Go is fine for this flow.
- **New backend component**: an `ocr-service` sitting behind (or beside) the main API — a Python process serving the PaddleOCR-VLM model, GPU-backed for acceptable latency. This has different infra requirements than the rest of the CRUD API (Python runtime, GPU/accelerated inference, model weights, likely its own deploy/scaling story) — treat it as a separate service the main API proxies to via `POST /ocr/serial` (§4), not a route bolted onto the CRUD backend.
- **Breaks pure offline-first for this one step.** Recognition requires a network round-trip. Handling:
  - **Online**: capture → upload → `POST /ocr/serial` → pre-fill the serial field, gatekeeper confirms/edits → proceeds as a normal local-first scan write (§3).
  - **Offline**: skip the OCR call, drop straight to manual serial entry (the mockup already has this pattern for student ID — "Enter ID number manually" — mirror it here rather than blocking the flow on a network call that can't succeed). Optionally queue the captured photo in the outbox for background OCR-and-backfill once connectivity returns, so the gatekeeper isn't stuck re-typing on a bad signal day but also isn't blocked from completing the check.
- Recognition should return a confidence score; below some threshold, treat it the same as an OCR failure and fall back to manual entry rather than risking a silently wrong serial (a false "match" or false "mismatch" is the one failure mode this whole app exists to prevent).

### 6.2 Remaining open questions

1. **Student ID barcode format** (Code128, QR, PDF417 — "Align ID card") — needed to configure `barcodeScannerSettings` correctly.
2. **Student ID format**: mockup mixes `STU-20441` and `BIT2024001` — pick one canonical format for the API contract.
3. **Session/idle-lock timeout** for shared gate devices.
4. Is `/scans/summary` (today's stats) computed server-side or derived client-side from the local `scans` table? Given offline-first, recommend deriving client-side from local data and treating the server value as a cross-device reconciliation source, not the primary source.
   
5. **PaddleOCR-VLM deployment target** — self-hosted GPU instance, managed inference endpoint, or containerized alongside the main API? Affects `ocr-service` latency and cost, and whether `/ocr/serial` needs its own timeout/circuit-breaker handling in the client so a slow model doesn't stall the scan flow.

## 7. Suggested build order

1. Theme tokens + core components (§5) — no logic, straight port from the HTML.
2. Local DB schema + Drizzle setup, seeded with mock data matching the mockup screens.
3. Static screens wired to local DB (Home, History, Profile, Register) — app fully usable offline against seed data before any backend exists.
4. Student ID barcode scanning (`expo-camera` built-in) — no external dependency, can build against Expo Go immediately.
5. Laptop serial capture UI + manual-entry fallback — build and test this before the `ocr-service` exists, since manual entry is the offline path regardless and shouldn't be an afterthought.
6. Stand up `ocr-service` (PaddleOCR-VLM) and wire `POST /ocr/serial` (§6.1) once the model deployment target (§6.2.5) is decided — independent of the main API's build.
7. Auth + API client + sync engine, once a backend implementing §4 exists.
8. EAS Build pipeline, Sentry, Maestro E2E for the scan-to-verify happy path + mismatch path.
