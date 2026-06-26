# syntax=docker/dockerfile:1

# ---- Stage 1: build the Vite frontend -----------------------------------
FROM node:20-slim AS frontend
WORKDIR /fe
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# ---- Stage 2: Python runtime (FastAPI + liteparse + LibreOffice) --------
FROM python:3.12-slim AS app
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

# LibreOffice (Calc) is required by liteparse to convert .xlsx/.xls -> parseable.
# Writer is added for .docx. Kept minimal to limit image size / cold start.
RUN apt-get update && apt-get install -y --no-install-recommends \
        libreoffice-calc \
        libreoffice-writer \
        fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    VERTEX_LOCATION=global \
    PORT=8080

# Install backend deps first (cached layer)
COPY backend/pyproject.toml ./
COPY backend/uv.lock* ./
RUN uv sync --no-dev

# App code + built frontend
COPY backend/app ./app
COPY --from=frontend /fe/dist ./static

EXPOSE 8080
# Cloud Run injects $PORT (8080). Shell form so it expands.
CMD uv run --no-dev uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8080}
