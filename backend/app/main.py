"""FinAlyzer backend — FastAPI app: upload/analyze, chat, and static frontend."""
from __future__ import annotations

import logging
import os
import uuid
from pathlib import Path

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import agent, routes, security, store
from .parsing import ParseError, parse_to_markdown
from .schema import AnalyzeResponse, ChatRequest, ChatResponse

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("finalyzer")

app = FastAPI(title="FinAlyzer", version="0.1.0")

# Auth + user-management routes (defined before the static catch-all below).
app.include_router(routes.router)


@app.on_event("startup")
def _bootstrap_admin() -> None:
    """Seed the first admin from env vars if no users exist yet — the initial
    way in. Idempotent: does nothing once any user has been created. Never
    raises: a store hiccup at boot must not take the whole service down (the
    admin can be re-seeded on the next start)."""
    email = os.getenv("BOOTSTRAP_ADMIN_EMAIL", "").strip().lower()
    password = os.getenv("BOOTSTRAP_ADMIN_PASSWORD", "").strip()
    if not email or not password:
        return
    try:
        st = store.get_store()
        if st.list():
            return
        user = st.build_user(
            email=email,
            role="admin",
            password_hash=security.hash_password(password),
            must_change=False,
            invited_by=None,
        )
        st.create(user)
        log.info("bootstrapped first admin: %s", email)
    except Exception as exc:  # noqa: BLE001
        log.error("admin bootstrap skipped (store error): %s", exc)

# In-memory dataset store (MVP). datasetId -> parsed markdown.
_DATASETS: dict[str, str] = {}

ALLOWED = {".xlsx", ".xls", ".csv", ".pdf", ".docx"}
MAX_BYTES = 200 * 1024 * 1024  # 200 MB, matches the upload UI copy

# frontend/dist is copied next to the backend in the container image.
FRONTEND_DIR = Path(__file__).resolve().parent.parent / "static"


@app.get("/api/health")
def health():
    return {"ok": True, "model": agent.model_label()}


@app.get("/api/sample-template")
def sample_template():
    from fastapi.responses import Response

    from . import sample
    data = sample.build_sample_xlsx()
    return Response(
        content=data,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": 'attachment; filename="FinAlyzer_sample_template.xlsx"'},
    )


@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze(file: UploadFile = File(...),
                  _user: dict = Depends(security.get_current_user)):
    name = file.filename or "upload"
    suffix = Path(name).suffix.lower()
    if suffix not in ALLOWED:
        raise HTTPException(400, f"Unsupported file type '{suffix}'. "
                                 f"Allowed: {', '.join(sorted(ALLOWED))}")
    data = await file.read()
    if not data:
        raise HTTPException(400, "Empty file")
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "File exceeds 200 MB limit")

    try:
        markdown = parse_to_markdown(data, name)
    except ParseError as exc:
        raise HTTPException(422, f"Could not parse file: {exc}") from exc

    analysis, source = agent.analyze(markdown, name)

    dataset_id = uuid.uuid4().hex[:12]
    _DATASETS[dataset_id] = markdown
    log.info("analyzed %s (%d bytes) via %s -> dataset %s",
             name, len(data), source, dataset_id)

    return AnalyzeResponse(
        datasetId=dataset_id,
        fileName=name,
        source=source,
        model=agent.model_label(),
        analysis=analysis,
    )


@app.post("/api/chat", response_model=ChatResponse)
def chat(req: ChatRequest, _user: dict = Depends(security.get_current_user)):
    if not req.question.strip():
        raise HTTPException(400, "Empty question")
    # Prefer the file the user uploaded this session; otherwise ground the answer
    # in the data currently on their dashboard (sent by the frontend). Only fall
    # back to another in-memory dataset if neither is available.
    context = _DATASETS.get(req.datasetId or "", "")
    if not context:
        context = req.context or ""
    if not context and _DATASETS:
        context = next(reversed(_DATASETS.values()))
    answer, source = agent.chat(req.question, context)
    return ChatResponse(answer=answer, source=source)


# ---- static frontend (defined last so /api/* wins) -----------------------
# The frontend is a set of static files (index.html + .jsx + ds/ css served as
# classic scripts via in-browser Babel). Serve any real file; fall back to
# index.html otherwise. Path-traversal is guarded by the resolve() check.
if FRONTEND_DIR.is_dir():
    _ROOT = FRONTEND_DIR.resolve()

    @app.get("/{full_path:path}")
    def spa(full_path: str):
        if full_path:
            candidate = (FRONTEND_DIR / full_path).resolve()
            if str(candidate).startswith(str(_ROOT)) and candidate.is_file():
                return FileResponse(candidate)
        return FileResponse(FRONTEND_DIR / "index.html")
else:
    @app.get("/")
    def root():
        return {"service": "finalyzer", "frontend": "not built",
                "model": agent.model_label()}
