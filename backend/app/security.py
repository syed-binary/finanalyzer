"""
FinAlyzer auth primitives + FastAPI dependencies.

Email + password sign-in: bcrypt-hashed passwords, JWT (HS256) session tokens.
Two roles — ``admin`` (manage users + full app) and ``cfo`` (full app only).

The JWT signing key comes from ``AUTH_SECRET``. In production set a strong,
stable value (so issued tokens survive restarts). For local dev a default is
used if unset.
"""
from __future__ import annotations

import logging
import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

import bcrypt
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from . import store

log = logging.getLogger("finalyzer.security")

ROLES = {"admin", "cfo"}
TOKEN_TTL = timedelta(days=7)
_ALGO = "HS256"

# `auto_error=False` so we can return a clean 401 instead of FastAPI's default.
_bearer = HTTPBearer(auto_error=False)


def _secret() -> str:
    s = os.getenv("AUTH_SECRET", "").strip()
    if not s:
        log.warning("AUTH_SECRET not set — using an insecure dev default. "
                    "Set AUTH_SECRET in production.")
        s = "dev-insecure-secret-change-me"
    return s


# ---- passwords -----------------------------------------------------------
def _encode(plain: str) -> bytes:
    # bcrypt hashes at most 72 bytes; truncate (standard practice) so longer
    # passphrases don't raise.
    return plain.encode("utf-8")[:72]


def hash_password(plain: str) -> str:
    return bcrypt.hashpw(_encode(plain), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(_encode(plain), hashed.encode("utf-8"))
    except (ValueError, TypeError):
        return False


def gen_temp_password(n: int = 5) -> str:
    """A short, readable one-time password, e.g. 'k7m-q2x9'. Unambiguous chars."""
    alphabet = "abcdefghijkmnpqrstuvwxyz23456789"  # no l/o/0/1
    pick = lambda k: "".join(secrets.choice(alphabet) for _ in range(k))
    return f"{pick(3)}-{pick(4)}"


# ---- tokens --------------------------------------------------------------
def make_token(user: dict) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user["uid"],
        "email": user["email"],
        "role": user["role"],
        "iat": now,
        "exp": now + TOKEN_TTL,
    }
    return jwt.encode(payload, _secret(), algorithm=_ALGO)


def decode_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, _secret(), algorithms=[_ALGO])
    except jwt.PyJWTError:
        return None


# ---- FastAPI dependencies ------------------------------------------------
def get_current_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(_bearer),
) -> dict:
    """Resolve the bearer token to a live, active user — else 401."""
    if creds is None or not creds.credentials:
        raise HTTPException(401, "Not authenticated")
    claims = decode_token(creds.credentials)
    if not claims:
        raise HTTPException(401, "Invalid or expired token")
    user = store.get_store().get(claims.get("sub", ""))
    if not user:
        raise HTTPException(401, "User no longer exists")
    if user.get("status") != "active":
        raise HTTPException(401, "Account is disabled")
    return user


def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(403, "Admin access required")
    return user
