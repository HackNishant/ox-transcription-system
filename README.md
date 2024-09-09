# OX Transcription System

Portfolio-grade MVP for a contact-center transcription pipeline: audio ingestion (including bulk upload and 3CX-style recording import), transcription review, and NLP summaries backed by a **mock AWS Transcribe / Comprehend** layer suitable for local demos and interviews.

## Overview

The system is split into an **Angular + Tailwind** dashboard and a **Node.js + Express** API. Jobs move from **QUEUED** → **PROCESSING** → **COMPLETED** with transcript text plus sentiment and entity enrichments. AWS calls are abstracted behind small service modules that read deterministic JSON fixtures, so reviewers can run everything without cloud credentials. A **3CX Web API** client stub demonstrates how recordings would be listed and imported into the same queue.

## Architecture

- **Frontend** (`frontend/`): Angular 18 standalone app, HTTP polling against the API, operations dashboard (bulk upload, 3CX panel, queue), job detail (transcript + sentiment + entities).
- **Backend** (`backend/`): Express REST API, in-memory job store, Multer for multipart uploads, pipeline that runs mock Transcribe then mock Comprehend.
- **Mocks** (`backend/data/mocks/`): Sample responses mirroring AWS shapes; duplicated under `docs/samples/` for easy browsing in PRs.
- **Diagram**: `docs/architecture.mmd` (Mermaid — render in GitHub, VS Code Mermaid extension, or [mermaid.live](https://mermaid.live)).

```text
Angular UI ──HTTP──► Express API ──► mockTranscribe / mockComprehend
                         │
                         └──► ThreeCxClient (mock or real HTTP)
```

## Features

- Bulk audio upload (`POST /api/jobs/bulk`) with queue table and status badges.
- Single-job pipeline with transcript, sentiment bars, entity table, key phrases.
- **3CX integration surface**: status ping, recording list, import-into-queue (`/api/3cx/*`) with mock data when `THREE_CX_MOCK` is unset or true.
- CORS-aware local dev (`CORS_ORIGIN` defaulting to `http://localhost:4200`).
- TypeScript end-to-end on API and UI; strict Angular templates.

## Setup

**Prerequisites:** Node.js 18+.

### Backend

```bash
cd backend
cp .env.example .env   # optional
npm install
npm run dev             # http://localhost:4000
# or: npm run build && npm start
```

Health check: `GET http://localhost:4000/api/health`

### Frontend

```bash
cd frontend
npm install
npm start               # http://localhost:4200
```

Ensure the API is running first. The UI targets `http://localhost:4000/api` (`frontend/src/environments/environment.ts`).

### Quick manual test

1. Open the dashboard, upload one or more small audio files (format is accepted; processing uses mocks).
2. Watch the queue transition to **COMPLETED**, then open **Open analysis** for transcript and NLP panels.
3. Use **Import recordings → queue** to enqueue jobs seeded from the 3CX mock feed.

## API summary

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Liveness |
| GET | `/api/jobs` | List jobs |
| GET | `/api/jobs/:id` | Job detail |
| POST | `/api/jobs` | Single upload (`audio` field) |
| POST | `/api/jobs/bulk` | Bulk upload (`audio` repeated) |
| GET | `/api/3cx/status` | Mock/live flag + health message |
| GET | `/api/3cx/recordings?limit=` | Recent recording metadata |
| POST | `/api/3cx/import` | Enqueue jobs from 3CX list (`{ "limit": 5 }`) |

## Future improvements

- Replace mock modules with **AWS SDK v3** (`@aws-sdk/client-transcribe`, `@aws-sdk/client-comprehend`), S3 for artifacts, and DynamoDB or Postgres for jobs.
- **3CX**: OAuth / API key vault, signed recording downloads, webhooks for completed calls, idempotent job keys per `callId`.
- AuthN/Z (OIDC), per-tenant isolation, rate limits, virus scan on upload.
- Real-time updates via **WebSocket** or SSE instead of polling.
- Transcript editor, human review workflow, export to CRM.

## License

Private portfolio / demonstration use unless you attach your own license.
