"""
FinAlyzer auth + user-management API.

Two route groups, both under ``/api``:
  * ``/api/auth/*``  — login, current user, change password (self-service)
  * ``/api/users*``  — admin-only user management (invite, role, enable/disable)

Admin invites create an account with a one-time temporary password that is
returned once (the UI shows it for the admin to copy and share). The user is
forced to change it on first login (``mustChangePassword``).
"""
from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException

from . import security, store
from .schema import (
    ChangePasswordRequest,
    CreateUserRequest,
    LoginRequest,
    TempPasswordResponse,
    TokenResponse,
    UpdateUserRequest,
    User,
)

log = logging.getLogger("finalyzer.routes")

router = APIRouter(prefix="/api")


# ---- auth (self-service) -------------------------------------------------
@router.post("/auth/login", response_model=TokenResponse)
def login(req: LoginRequest):
    user = store.get_store().get_by_email(req.email)
    if (not user
            or user.get("status") != "active"
            or not security.verify_password(req.password, user.get("passwordHash", ""))):
        # One generic message — don't reveal which part was wrong.
        raise HTTPException(401, "Invalid email or password")
    token = security.make_token(user)
    return TokenResponse(token=token, user=User(**store.public_user(user)))


@router.get("/auth/me", response_model=User)
def me(current: dict = Depends(security.get_current_user)):
    return User(**store.public_user(current))


@router.post("/auth/change-password", response_model=User)
def change_password(req: ChangePasswordRequest,
                    current: dict = Depends(security.get_current_user)):
    if not security.verify_password(req.currentPassword, current.get("passwordHash", "")):
        raise HTTPException(400, "Current password is incorrect")
    updated = store.get_store().update(
        current["uid"],
        passwordHash=security.hash_password(req.newPassword),
        mustChangePassword=False,
    )
    return User(**store.public_user(updated))


# ---- user management (admin only) ----------------------------------------
def _count_active_admins(users: list[dict]) -> int:
    return sum(1 for u in users if u.get("role") == "admin" and u.get("status") == "active")


@router.get("/users", response_model=list[User])
def list_users(_: dict = Depends(security.require_admin)):
    return [User(**store.public_user(u)) for u in store.get_store().list()]


@router.post("/users", response_model=TempPasswordResponse, status_code=201)
def create_user(req: CreateUserRequest, admin: dict = Depends(security.require_admin)):
    st = store.get_store()
    temp = security.gen_temp_password()
    user = st.build_user(
        email=req.email,
        role=req.role,
        password_hash=security.hash_password(temp),
        must_change=True,
        invited_by=admin["email"],
    )
    try:
        st.create(user)
    except ValueError as exc:
        raise HTTPException(409, str(exc)) from exc
    log.info("user %s invited as %s by %s", user["email"], user["role"], admin["email"])
    return TempPasswordResponse(user=User(**store.public_user(user)), tempPassword=temp)


@router.patch("/users/{uid}", response_model=User)
def update_user(uid: str, req: UpdateUserRequest, admin: dict = Depends(security.require_admin)):
    st = store.get_store()
    target = st.get(uid)
    if not target:
        raise HTTPException(404, "User not found")

    fields = req.model_dump(exclude_none=True)
    if not fields:
        return User(**store.public_user(target))

    # Guard: never strip the last active admin (by demotion or disabling).
    demoting = fields.get("role") and fields["role"] != "admin"
    disabling = fields.get("status") == "disabled"
    if (demoting or disabling) and target.get("role") == "admin" and target.get("status") == "active":
        if _count_active_admins(st.list()) <= 1:
            raise HTTPException(400, "Cannot remove the last active admin")

    updated = st.update(uid, **fields)
    return User(**store.public_user(updated))


@router.post("/users/{uid}/reset-password", response_model=TempPasswordResponse)
def reset_password(uid: str, _: dict = Depends(security.require_admin)):
    st = store.get_store()
    target = st.get(uid)
    if not target:
        raise HTTPException(404, "User not found")
    temp = security.gen_temp_password()
    updated = st.update(
        uid,
        passwordHash=security.hash_password(temp),
        mustChangePassword=True,
    )
    return TempPasswordResponse(user=User(**store.public_user(updated)), tempPassword=temp)


@router.delete("/users/{uid}", status_code=204)
def delete_user(uid: str, admin: dict = Depends(security.require_admin)):
    st = store.get_store()
    target = st.get(uid)
    if not target:
        raise HTTPException(404, "User not found")
    if uid == admin["uid"]:
        raise HTTPException(400, "You cannot delete your own account")
    if target.get("role") == "admin" and target.get("status") == "active":
        if _count_active_admins(st.list()) <= 1:
            raise HTTPException(400, "Cannot delete the last active admin")
    st.delete(uid)
    return None
