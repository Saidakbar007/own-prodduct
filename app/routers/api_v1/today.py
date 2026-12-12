"""
GET /api/v1/today, POST /api/v1/checkin (Этап 1 newfront, PROMPT.md).

Та же сборка данных, что у app/routers/today.py::today_page (сезон/чек-ин/
лента дня/вопрос дня/привычки дня) — переиспользуем приватные хелперы того
модуля и сервисы напрямую, а не переписываем алгоритм. Ответ — только
примитивные поля, которые реально нужны фронтенду, не ORM-объекты целиком.
"""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel
from sqlmodel import Session

from app.database import get_session
from app.models import Profile, User
from app.newlife.goal_catalog import goal_meta
from app.routers.api_v1.deps import get_api_user
from app.routers.api_v1.schemas import CheckinIn
from app.routers.today import (
    RING_CIRCUMFERENCE,
    _build_radar_chart,
    _build_sphere_tree,
    _build_week_bars,
    _home_bad_habits,
    _home_good_habits,
    _prepare_season,
    _wave_today_checkins,
)
from app.services.checkin_service import (
    get_checkin,
    is_in_recovery_mode,
    log_checkin,
    log_method_shown,
    should_offer_recovery_mode,
    start_recovery_mode,
)
from app.services.day_questions import todays_question
from app.services.newlife_onboarding import has_completed_profile
from app.services.progress import sphere_radar_values
from app.services.schedule_service import get_or_build_schedule_for_day
from app.services.seasons import compute_forecast, get_day, goal_metric_for_season, today_day_number
from app.services.usertime import today_for
from sqlmodel import select

router = APIRouter()


def _checkin_out(checkin):
    if not checkin:
        return None
    return {"energy": checkin.energy, "stress": checkin.stress, "mood": checkin.mood}


def _season_out(db: Session, season, today):
    day_number = today_day_number(season, today)
    day = get_day(db, season.id, day_number)
    if not day:
        return None
    metric = goal_metric_for_season(season)
    sphere = goal_meta(season.template_id)
    return {
        "id": season.id,
        "template_id": season.template_id,
        "sphere_id": sphere.sphere if sphere else None,
        "status": season.status,
        "day_number": day_number,
        "length_days": season.length_days,
        "day_status": day.status,
        "day_kind": day.kind,
        "percent": round(day_number / season.length_days, 4),
        "forecast": round(compute_forecast(db, season, day_number), 1),
        "metric_kind": metric.kind if metric else "measure",
        "checkins_today": _wave_today_checkins(db, season, today),
    }


def _schedule_out(blocks):
    return [
        {
            "start_time": b.start_time,
            "end_time": b.end_time,
            "kind": b.kind,
            "title": b.title,
            "status": b.status,
        }
        for b in blocks
    ]


def _day_question_out(question):
    if not question:
        return None
    return {"id": question.id, "sphere": question.sphere, "text": question.text, "options": question.options}


def _habit_out(row):
    h = row["habit"]
    return {
        "id": h.id,
        "title": h.title,
        "today_status": row["today_status"],
        "streak": row["streak"],
    }


def _bad_habit_out(row):
    bh = row["bad_habit"]
    return {
        "id": bh.id,
        "title": bh.title,
        "clean_days": row["clean_days"],
        "clean_hours": row["clean_hours"],
    }


@router.get("/today")
def api_today(request: Request, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    profile = db.exec(select(Profile).where(Profile.uid == user.id)).first()
    if not has_completed_profile(profile):
        return {"onboarding_required": True}

    today = today_for(user)
    season = _prepare_season(request, user, db)

    radar_values = sphere_radar_values(db, user.id, today)
    sphere_tree = _build_sphere_tree(db, user, today, radar_values)
    radar_chart = _build_radar_chart(radar_values)

    return {
        "onboarding_required": False,
        "date": today.isoformat(),
        "season": _season_out(db, season, today) if season else None,
        "checkin": _checkin_out(get_checkin(db, user.id, today)),
        "in_recovery": is_in_recovery_mode(db, user.id, today),
        "offer_recovery": should_offer_recovery_mode(db, user.id, today),
        "schedule": _schedule_out(get_or_build_schedule_for_day(db, user, today)),
        "day_question": _day_question_out(todays_question(db, user.id, profile, today)),
        "good_habits": [_habit_out(r) for r in _home_good_habits(db, user.id, today)],
        "bad_habits": [_bad_habit_out(r) for r in _home_bad_habits(db, user.id, datetime.now(timezone.utc))],
        "sphere_tree": sphere_tree,
        "radar_chart": radar_chart,
        "week_bars": _build_week_bars(db, user, today),
        "ring_circumference": round(RING_CIRCUMFERENCE, 1),
    }


@router.post("/checkin")
def api_submit_checkin(body: CheckinIn, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    today = today_for(user)
    checkin = log_checkin(db, user.id, today, body.energy, body.stress, body.mood)
    return _checkin_out(checkin)


class RecoveryStartIn(BaseModel):
    obstacle: str | None = None


@router.post("/today/recovery/start")
def api_recovery_start(body: RecoveryStartIn, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    start_recovery_mode(db, user.id, body.obstacle or None)
    return {"in_recovery": True}


@router.post("/today/recovery/decline")
def api_recovery_decline(user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    log_method_shown(db, user.id, "recovery_mode", "declined", accepted=False)
    return {"declined": True}
