"""GET /api/v1/profile/wheel (Этап 1 newfront) — колесо жизни (11 сфер),
нужно для прототипа Вселенной (Этап 3): уровень и активность сферы на
каждой планете. Та же выборка, что app/routers/profile.py::wheel_page."""

import os

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlmodel import Session, select

from app.auth import verify_password
from app.database import get_session
from app.i18n import translate
from app.models import Commitment, Profile, Proof, Season, SphereState, User
from app.newlife.goal_catalog import all_goals
from app.newlife.methods import METHODS
from app.newlife.spheres import SPHERE_BY_ID, SPHERES, has_goal_catalog
from app.routers.api_v1.deps import get_api_user
from app.routers.profile import can_change_timezone, hero_caption_for, hero_stage_for, timezone_options_for
from app.services.data_privacy import delete_user_account
from app.services.usertime import is_valid_timezone

router = APIRouter()


@router.get("/profile/wheel")
def api_wheel(user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    states = {s.sphere_id: s for s in db.exec(select(SphereState).where(SphereState.uid == user.id)).all()}
    rows = []
    for sphere in SPHERES:
        state = states.get(sphere.id)
        rows.append(
            {
                "id": sphere.id,
                "name": translate(user.language, f"sphere.{sphere.id}.name"),
                "color": sphere.color,
                "level": state.level if state else None,
                "active": bool(state and state.active),
                "live": has_goal_catalog(sphere.id),
            }
        )
    return {"spheres": rows}


@router.get("/me")
def api_me(user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    completed = db.exec(select(Season).where(Season.uid == user.id, Season.status == "finished")).all()
    stage = hero_stage_for(len(completed))
    profile = db.exec(select(Profile).where(Profile.uid == user.id)).first()
    sphere_states = db.exec(select(SphereState).where(SphereState.uid == user.id, SphereState.active.is_(True))).all()
    wheel = [{"id": s.sphere_id, "name": translate(user.language, f"sphere.{s.sphere_id}.name"), "level": s.level} for s in sphere_states if s.sphere_id in SPHERE_BY_ID]
    commitments_count = len(db.exec(select(Commitment).where(Commitment.uid == user.id, Commitment.active.is_(True))).all())

    return {
        "name": user.name,
        "hero_stage": stage,
        "hero_caption": hero_caption_for(len(completed), user.language),
        "wheel": wheel,
        "commitments_count": commitments_count,
        "completed_count": len(completed),
        "language": user.language,
        "timezone": user.timezone,
        "can_change_timezone": can_change_timezone(user),
        "timezone_options": timezone_options_for(user),
    }


@router.get("/methods")
def api_methods(user: User = Depends(get_api_user)):
    methods = [{"id": m.id, "name": m.name, "trigger": m.trigger, "source": m.source} for m in METHODS]
    seen = set()
    sources = []
    for goal in all_goals():
        if goal.source.is_heuristic or goal.source.name in seen:
            continue
        seen.add(goal.source.name)
        sources.append({"source": goal.source.name, "source_url": goal.source.url, "safe_rate": goal.pace})
    return {"methods": methods, "sources": sources}


@router.get("/help")
def api_help(user: User = Depends(get_api_user)):
    return {"helpline_uz": os.getenv("HELPLINE_UZ") or None}


class LanguageIn(BaseModel):
    language: str


@router.post("/profile/language")
def api_set_language(body: LanguageIn, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    """Быстрое переключение языка (MeScreen) — без часового пояса, в отличие
    от полной формы настроек (`/profile/settings`). Чтобы серверный текст
    (имена сфер, guide, mascot-фразы — все через translate(user.language, ...))
    сразу переключался вместе с клиентским словарём i18n, а не расходился."""
    if body.language in ("ru", "uz"):
        user.language = body.language
        db.add(user)
        db.commit()
    return {"ok": True}


class SettingsIn(BaseModel):
    language: str
    timezone: str


@router.post("/profile/settings")
def api_set_settings(body: SettingsIn, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    if body.language in ("ru", "uz"):
        user.language = body.language
    changed_timezone = False
    if body.timezone != user.timezone:
        if can_change_timezone(user) and is_valid_timezone(body.timezone):
            from datetime import datetime, timezone as dt_timezone

            user.timezone = body.timezone
            user.timezone_changed_at = datetime.now(dt_timezone.utc)
            changed_timezone = True
    db.add(user)
    db.commit()
    return {"ok": True, "timezone_changed": changed_timezone}


@router.post("/profile/delete-photos")
def api_delete_photos(user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    proofs = db.exec(select(Proof).where(Proof.uid == user.id)).all()
    for proof in proofs:
        path = os.path.join("uploads", proof.filename)
        if os.path.exists(path):
            os.remove(path)
        db.delete(proof)
    db.commit()
    return {"ok": True}


class DeleteAccountIn(BaseModel):
    password: str
    confirm: bool


@router.post("/profile/delete-account")
def api_delete_account(body: DeleteAccountIn, request: Request, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    if not verify_password(body.password, user.password_hash) or not body.confirm:
        raise HTTPException(status_code=422, detail="confirm_failed")
    delete_user_account(db, user.id)
    request.session.clear()
    return {"ok": True}
