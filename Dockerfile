# syntax=docker/dockerfile:1
# Single-stage: Python runtime (FastAPI + liteparse + LibreOffice). The frontend
# is static (in-browser Babel), copied straight into the image — no Node build.
FROM python:3.12-slim AS app
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

# LibreOffice (Calc/Writer) is required by liteparse to convert Office docs.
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

# Backend deps (cached layer)
COPY backend/pyproject.toml ./
COPY backend/uv.lock* ./
RUN uv sync --no-dev

# App code + static frontend
COPY backend/app ./app
COPY web ./static

EXPOSE 8080
# Cloud Run injects $PORT (8080). Shell form so it expands.
CMD uv run --no-dev uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8080}
