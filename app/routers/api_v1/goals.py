"""GET/POST /api/v1/goals*, /goal/*, /measure*, /season/*/reveal, /season/*/next
(Этап 5 BUILD.md) — та же сборка, что app/routers/season.py, measure.py,
reveal.py, JSON вместо шаблона. Бинарные ответы (PNG-карточки, видео)
НЕ дублируем — фронтенд ссылается на существующие
/season/{id}/reveal/card.png и /season/{id}/episode/{w}/card.png напрямую
(та же cookie-сессия, статус 200 уже работает, см. DECISIONS.md)."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlmodel import Session, select

from app.database import get_session
from app.i18n import translate
from app.models import Measurement, Profile, Season, SeasonDay, SphereState, User
from app.newlife.goal_catalog import goal_meta, guide_for_display, ladder_for_display
from app.newlife.spheres import SPHERES, is_valid_sphere
from app.routers.api_v1.deps import get_api_user
from app.routers.season import (
    RING_CIRCUMFERENCE,
    _build_roadmap,
    _display_meta,
    _ladder_context,
    _own_season,
    _sphere_icon_svg,
    _template_sphere,
    _build_sparkline,
)
from app.seasons import engine
from app.seasons_library.loader import get_template, load_library
from app.services.events import log_event_safe
from app.services.mascot import phrase_for
from app.services.reveals import get_or_create_reveal
from app.services.seasons import (
    MAX_ACTIVE_SEASONS,
    compute_forecast,
    ensure_days_built_for_today,
    get_active_seasons,
    get_current_season,
    goal_metric_for_season,
    sum_logged_minutes_since_last_measure,
    sync_season_state,
    today_day_number,
)
from app.services.usertime import today_for
from app.services.video import ffmpeg_available

router = APIRouter()


@router.get("/goals")
def api_goals_hub(user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    states = {s.sphere_id: s for s in db.exec(select(SphereState).where(SphereState.uid == user.id)).all()}
    tiles = [
        {"id": s.id, "name": translate(user.language, f"sphere.{s.id}.name"), "color": s.color, "active": bool(states.get(s.id) and states[s.id].active)}
        for s in SPHERES
    ]
    return {"tiles": tiles}


@router.get("/goals/{sphere_id}")
def api_goals_sphere(sphere_id: str, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    if not is_valid_sphere(sphere_id):
        raise HTTPException(status_code=404)
    today = today_for(user)
    active = get_active_seasons(db, user.id)
    for season in active:
        ensure_days_built_for_today(db, season, today)
        sync_season_state(db, season, today)
    active = get_active_seasons(db, user.id)
    active_in_sphere = [s for s in active if _template_sphere(s.template_id) == sphere_id]

    active_cards = []
    for s in active_in_sphere:
        day_number = max(1, (today - s.start_date).days + 1)
        percent = min(1.0, day_number / s.length_days) if s.length_days else 0.0
        active_cards.append(
            {
                "id": s.id,
                "template_id": s.template_id,
                "day_number": day_number,
                "length_days": s.length_days,
                "ring_circumference": round(RING_CIRCUMFERENCE, 1),
                "ring_offset": round(RING_CIRCUMFERENCE * (1 - percent), 1),
            }
        )

    started_template_ids = {s.template_id for s in db.exec(select(Season).where(Season.uid == user.id)).all()}
    catalog = [
        {"id": t.id, "title": goal_meta(t.id).title.text(user.language) if goal_meta(t.id) else t.id, "lengths": t.lengths, "meta": _display_meta(t.id)}
        for t in sorted(load_library().values(), key=lambda t: t.id)
        if _template_sphere(t.id) == sphere_id and t.id not in started_template_ids
    ]
    return {
        "sphere": {"id": sphere_id, "name": translate(user.language, f"sphere.{sphere_id}.name")},
        "active_cards": active_cards,
        "catalog": catalog,
        "can_start": len(active) < MAX_ACTIVE_SEASONS,
    }


@router.get("/goal/{season_id}")
def api_goal_detail(season_id: int, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season = _own_season(db, season_id, user)
    today = today_for(user)
    if season.status == "active":
        ensure_days_built_for_today(db, season, today)
        season = sync_season_state(db, season, today)
    if season.status == "finished":
        return {"finished": True}

    measurements = db.exec(select(Measurement).where(Measurement.season_id == season.id).order_by(Measurement.day_number)).all()
    today_number = max(1, (today - season.start_date).days + 1)
    forecast = compute_forecast(db, season, today_number)
    template_entry = goal_meta(season.template_id)

    return {
        "finished": False,
        "id": season.id,
        "template_id": season.template_id,
        "title": template_entry.title.text(user.language) if template_entry else season.template_id,
        "status": season.status,
        "today_number": today_number,
        "length_days": season.length_days,
        "forecast": round(forecast, 1),
        "sparkline": _build_sparkline(measurements),
        "guide": guide_for_display(season.template_id, user.language),
        "ladder": _ladder_context(season, user.language),
        "roadmap": _build_roadmap(season, today_number, user.language),
    }


@router.post("/goal/{season_id}/ladder/advance")
def api_ladder_advance(season_id: int, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season = _own_season(db, season_id, user)
    rungs = ladder_for_display(season.template_id, user.language)
    if rungs and season.ladder_rung < len(rungs):
        season.ladder_rung += 1
        db.add(season)
        db.commit()
        log_event_safe(db, "ladder_rung_done", uid=user.id, season_id=season.id)
    return {"ok": True}


@router.post("/goal/{season_id}/ladder/skip")
def api_ladder_skip(season_id: int, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season = _own_season(db, season_id, user)
    log_event_safe(db, "ladder_rung_skipped", uid=user.id, season_id=season.id)
    return {"ok": True}


# -------------------------------------------------------------------- measure


@router.get("/measure")
def api_measure_form(request: Request, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season = get_current_season(db, user.id, request)
    if not season:
        return {"has_season": False}
    today = today_for(user)
    ensure_days_built_for_today(db, season, today)
    template = get_template(season.template_id)
    metric = goal_metric_for_season(season)

    prefill_value = None
    if metric and metric.kind == "timer":
        logged = sum_logged_minutes_since_last_measure(db, season, today_day_number(season, today))
        if logged > 0:
            prefill_value = logged

    return {
        "has_season": True,
        "season_id": season.id,
        "metric_prompt": template.measure.prompt,
        "metric_kind": metric.kind if metric else None,
        "metric_unit": metric.unit if metric else None,
        "metric_rounding": metric.rounding if metric else None,
        "prefill_value": prefill_value,
    }


class MeasureIn(BaseModel):
    value: float
    secondary_value: Optional[float] = None


@router.post("/measure")
def api_measure_submit(body: MeasureIn, request: Request, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    from datetime import datetime, timezone

    from app.newlife.rounding import round_to_step
    from app.services.trust import apply_trust_penalty, is_measurement_plausible

    season = get_current_season(db, user.id, request)
    if not season:
        raise HTTPException(status_code=404, detail="no_active_season")
    today = today_for(user)
    ensure_days_built_for_today(db, season, today)
    template = get_template(season.template_id)
    metric = goal_metric_for_season(season)
    value = round_to_step(body.value, metric.rounding) if metric else body.value

    previous = db.exec(
        select(Measurement.value).where(Measurement.season_id == season.id).order_by(Measurement.day_number.desc())
    ).first()
    plausible = is_measurement_plausible(previous, value)
    if not plausible:
        user.trust_score = apply_trust_penalty(user.trust_score, 20)
        db.add(user)

    day_number = today_day_number(season, today)
    db.add(Measurement(season_id=season.id, day_number=day_number, value=value, secondary_value=body.secondary_value, measured_at=datetime.now(timezone.utc)))

    day = db.exec(select(SeasonDay).where(SeasonDay.season_id == season.id, SeasonDay.day_number == day_number)).first()
    if day and day.status == "planned":
        day.status = "done"
        day.done_at = datetime.now(timezone.utc)
        db.add(day)
    db.commit()
    log_event_safe(db, "measurement_logged", uid=user.id, season_id=season.id)

    phase = next(p for p in template.phases if p.phase == season.current_phase)
    expected_value = season.baseline_value + phase.days[0].expected_progress * day_number
    suggested_phase = engine.adapt_phase(template, season.current_phase, value, expected_value, template.safety.max_phase_jump)
    better = value > expected_value if template.metric.direction == "up" else value < expected_value
    mascot_event = "measure_better" if better else "measure_worse"

    return {
        "value": value,
        "expected": round(expected_value, 1),
        "plausible": plausible,
        "suggested_phase": suggested_phase,
        "current_phase": season.current_phase,
        "mascot_phrase": phrase_for(mascot_event, user.language),
    }


class MeasureAdaptIn(BaseModel):
    accept: bool
    phase: int


@router.post("/measure/adapt")
def api_measure_adapt(body: MeasureAdaptIn, request: Request, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season = get_current_season(db, user.id, request)
    if season and body.accept:
        season.current_phase = body.phase
        db.add(season)
        db.commit()
    return {"ok": True, "season_id": season.id if season else None}


# ---------------------------------------------------------------------- reveal


@router.get("/season/{season_id}/reveal")
def api_reveal(season_id: int, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season = _own_season(db, season_id, user)
    today = today_for(user)
    season = sync_season_state(db, season, today)
    if season.status != "finished":
        return {"finished": False}

    reveal = get_or_create_reveal(db, season)
    profile = db.exec(select(Profile).where(Profile.uid == user.id)).first()
    hide_before_after = bool(profile and profile.disordered_eating_signal and season.template_id in ("fat_loss_safe", "muscle_gain"))
    proof_ids = db.exec(select(SeasonDay.proof_id).where(SeasonDay.season_id == season.id, SeasonDay.proof_id.is_not(None))).all()

    return {
        "finished": True,
        "tier": reveal.tier,
        "mascot_phrase": phrase_for(f"reveal_{reveal.tier}", user.language),
        "has_video": ffmpeg_available() and bool(proof_ids),
        "hide_before_after": hide_before_after,
        "card_url": f"/season/{season.id}/reveal/card.png",
        "video_url": f"/season/{season.id}/reveal/video.mp4" if ffmpeg_available() and proof_ids else None,
    }


@router.post("/season/{season_id}/next")
def api_next_season(season_id: int, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season = _own_season(db, season_id, user)
    log_event_safe(db, "next_season_started", uid=user.id, season_id=season.id)
    return {"ok": True}
