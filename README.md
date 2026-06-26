# FinAlyzer — MVP

CFO workspace that turns an uploaded Excel workbook into a live financial
dashboard. Upload `.xlsx` → parse with LlamaIndex **liteparse** → a GCP **Vertex
AI** agent (model chosen from Model Garden / Agent Garden) extracts KPIs,
trends, variance and anomalies → the dashboard renders the real numbers.

## Architecture

```
frontend/   Vite + React  — Avalora dashboard, "Upload Excel" button, AI panel
backend/    FastAPI (uv)   — /api/analyze (liteparse + agent), /api/chat, serves frontend
synthetic/  generate.py    — Crestline_Q1_2026.xlsx demo workbook (dev only)
Dockerfile  multi-stage    — vite build + python3.12 + LibreOffice runtime
deploy.sh   Cloud Run deploy to me-central1 (Doha), model via Vertex GLOBAL endpoint
```

One Cloud Run container serves the built frontend at `/` and the API at `/api/*`.

## Local development

```bash
# 1. backend (terminal A)
cd backend && uv sync && uv run uvicorn app.main:app --reload --port 8080

# 2. frontend (terminal B)
cd frontend && npm install && npm run dev      # http://localhost:5173 (proxies /api)

# 3. demo workbook
uv run --with openpyxl python synthetic/generate.py
# then click "Upload Excel" in the UI and pick synthetic/Crestline_Q1_2026.xlsx
```

Without `VERTEX_MODEL` set, the backend uses a deterministic **heuristic**
extractor so the full round-trip works with no GCP. Parsing `.xlsx` locally
requires LibreOffice (`brew install --cask libreoffice`); `.pdf`/`.csv` do not.

## Deploy

```bash
./deploy.sh     # see deploy.sh header for prerequisites
```

- **App region:** `me-central1` (Doha) — closest GCP region to the UAE (no UAE/Egypt region exists).
- **Model endpoint:** Vertex AI `global` (Gemini is not served from me-central).
- The script records & restores your active `gcloud` account so other logins are untouched.

## Model selection (Gemini 3.1 series)

Two models, split by task complexity:

| Task | Model | Why |
| --- | --- | --- |
| Excel → structured metrics, anomalies + commentary (complex) | `gemini-3.1-pro-preview` | Advanced reasoning, 1M-token context |
| Chat assistant (light, high-volume) | `gemini-3.1-flash-lite` | Most cost-efficient, low latency |

Configured via env (Cloud Run sets these from `deploy.sh`):
```
VERTEX_PROJECT         GCP project id (blank => heuristic fallback, no GCP)
VERTEX_LOCATION        global
VERTEX_MODEL_ANALYZE   gemini-3.1-pro-preview
VERTEX_MODEL_CHAT      gemini-3.1-flash-lite
# VERTEX_MODEL         optional single override for both
```
