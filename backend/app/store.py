"""
FinAlyzer user persistence.

The app's first durable store: user accounts + roles for RBAC. Mirrors the
Vertex-vs-heuristic fallback pattern in ``agent.py`` — a Firestore-backed store
in the cloud, and a JSON-file store for local development with no GCP.

A "user" is a plain dict:
    {
      "uid": str,                 # doc id, uuid hex
      "email": str,               # lowercased, unique
      "role": "admin" | "cfo",
      "passwordHash": str,
      "status": "active" | "disabled",
      "mustChangePassword": bool,
      "createdAt": str,           # ISO-8601
      "invitedBy": str | None,    # email of the admin who created it
    }

Callers never see ``passwordHash`` in API responses — strip it with
``public_user()`` before returning.
"""
from __future__ import annotations

import json
import logging
import os
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

log = logging.getLogger("finalyzer.store")

USERS_COLLECTION = "users"


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_uid() -> str:
    return uuid.uuid4().hex


def public_user(u: Optional[dict]) -> Optional[dict]:
    """Strip the password hash for API responses."""
    if not u:
        return None
    return {k: v for k, v in u.items() if k != "passwordHash"}


class _BaseStore:
    """Common helpers shared by both backends."""

    def build_user(self, *, email: str, role: str, password_hash: str,
                   must_change: bool, invited_by: Optional[str]) -> dict:
        return {
            "uid": new_uid(),
            "email": email.strip().lower(),
            "role": role,
            "passwordHash": password_hash,
            "status": "active",
            "mustChangePassword": must_change,
            "createdAt": _now_iso(),
            "invitedBy": invited_by,
        }


class FirestoreUserStore(_BaseStore):
    """Durable store on GCP Firestore (Native mode). Uses ADC — no key files."""

    def __init__(self, project: str):
        from google.cloud import firestore  # lazy import: local dev needs no GCP

        self._db = firestore.Client(project=project)
        self._col = self._db.collection(USERS_COLLECTION)
        log.info("Firestore user store ready: project=%s", project)

    def get(self, uid: str) -> Optional[dict]:
        snap = self._col.document(uid).get()
        return snap.to_dict() if snap.exists else None

    def get_by_email(self, email: str) -> Optional[dict]:
        email = email.strip().lower()
        docs = self._col.where("email", "==", email).limit(1).stream()
        for d in docs:
            return d.to_dict()
        return None

    def list(self) -> List[dict]:
        return [d.to_dict() for d in self._col.stream()]

    def create(self, user: dict) -> dict:
        if self.get_by_email(user["email"]):
            raise ValueError("A user with that email already exists")
        self._col.document(user["uid"]).set(user)
        return user

    def update(self, uid: str, **fields) -> Optional[dict]:
        doc = self._col.document(uid)
        if not doc.get().exists:
            return None
        doc.update(fields)
        return doc.get().to_dict()

    def delete(self, uid: str) -> bool:
        doc = self._col.document(uid)
        if not doc.get().exists:
            return False
        doc.delete()
        return True


class LocalFileUserStore(_BaseStore):
    """Dev fallback: a JSON file. Thread-safe for the single-process dev server."""

    def __init__(self, path: Path):
        self._path = path
        self._lock = threading.Lock()
        self._path.parent.mkdir(parents=True, exist_ok=True)
        if not self._path.exists():
            self._write([])
        log.info("Local file user store ready: %s", self._path)

    def _read(self) -> List[dict]:
        try:
            return json.loads(self._path.read_text() or "[]")
        except (OSError, json.JSONDecodeError):
            return []

    def _write(self, users: List[dict]) -> None:
        self._path.write_text(json.dumps(users, indent=2))

    def get(self, uid: str) -> Optional[dict]:
        with self._lock:
            return next((u for u in self._read() if u["uid"] == uid), None)

    def get_by_email(self, email: str) -> Optional[dict]:
        email = email.strip().lower()
        with self._lock:
            return next((u for u in self._read() if u["email"] == email), None)

    def list(self) -> List[dict]:
        with self._lock:
            return self._read()

    def create(self, user: dict) -> dict:
        with self._lock:
            users = self._read()
            if any(u["email"] == user["email"] for u in users):
                raise ValueError("A user with that email already exists")
            users.append(user)
            self._write(users)
            return user

    def update(self, uid: str, **fields) -> Optional[dict]:
        with self._lock:
            users = self._read()
            for u in users:
                if u["uid"] == uid:
                    u.update(fields)
                    self._write(users)
                    return u
            return None

    def delete(self, uid: str) -> bool:
        with self._lock:
            users = self._read()
            kept = [u for u in users if u["uid"] != uid]
            if len(kept) == len(users):
                return False
            self._write(kept)
            return True


_store: Optional[_BaseStore] = None


def get_store() -> _BaseStore:
    """Lazily build the store. Firestore when a GCP project + Firestore are
    available; otherwise the local JSON file (so local dev needs no GCP)."""
    global _store
    if _store is not None:
        return _store

    project = os.getenv("VERTEX_PROJECT") or os.getenv("GOOGLE_CLOUD_PROJECT", "")
    firestore_off = os.getenv("FIRESTORE_ENABLED", "").strip().lower() in {"0", "false", "no"}

    if project and not firestore_off:
        try:
            _store = FirestoreUserStore(project)
            return _store
        except Exception as exc:  # noqa: BLE001
            log.warning("Firestore unavailable, using local file store: %s", exc)

    data_dir = Path(__file__).resolve().parent.parent / "data"
    _store = LocalFileUserStore(data_dir / "users.json")
    return _store
