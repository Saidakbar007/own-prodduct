"""GET/POST /api/v1/habits* (Этап 1 newfront) — те же сервисы, что
app/routers/habits.py, ответ JSON вместо шаблона."""

import json
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlmodel import Session, select

from app.database import get_session
from app.models import BadHabit, Habit, User
from app.newlife.habit_catalog import bad_habit_item_by_id, habit_item_by_id, load_bad_habit_catalog, load_habit_catalog
from app.newlife.spheres import SPHERES
from app.routers.api_v1.deps import get_api_user
from app.routers.api_v1.schemas import BadHabitSlipIn, HabitLogIn
from app.routers.habits import ALL_WEEKDAYS
from app.services.habits import (
    bad_habit_recent_average,
    clean_duration,
    habit_logs_by_date,
    habit_streak,
    log_bad_habit_slip,
    log_habit,
    most_common_trigger,
    week_completion_rate,
)
from app.services.schedule_service import week_dates
from app.services.usertime import today_for

router = APIRouter()


@router.get("/habits")
def api_habits(user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    today = today_for(user)
    monday = week_dates(today)[0]

    habits = db.exec(select(Habit).where(Habit.uid == user.id, Habit.active.is_(True))).all()
    good = []
    for h in habits:
        logs = habit_logs_by_date(db, h.id)
        good.append(
            {
                "id": h.id,
                "title": h.title,
                "today_status": logs.get(today),
                "streak": habit_streak(db, h, today),
                "week_rate": round(week_completion_rate(db, h, monday) * 100),
            }
        )

    bad_habits = db.exec(select(BadHabit).where(BadHabit.uid == user.id, BadHabit.active.is_(True))).all()
    now = datetime.now(timezone.utc)
    bad = []
    for bh in bad_habits:
        avg = bad_habit_recent_average(db, bh.id, today)
        clean = clean_duration(db, bh, now)
        bad.append(
            {
                "id": bh.id,
                "title": bh.title,
                "avg_per_day": round(avg, 1) if avg is not None else None,
                "common_trigger": most_common_trigger(db, bh.id),
                "clean_days": clean.days,
                "clean_hours": clean.seconds // 3600,
            }
        )

    return {"good": good, "bad": bad}


@router.post("/habits/{habit_id}/log")
def api_log_habit(
    habit_id: int,
    body: HabitLogIn,
    user: User = Depends(get_api_user),
    db: Session = Depends(get_session),
):
    habit = db.get(Habit, habit_id)
    if not habit or habit.uid != user.id:
        raise HTTPException(status_code=404)
    today = today_for(user)
    log_habit(db, habit.id, today, body.status, datetime.now(timezone.utc))
    logs = habit_logs_by_date(db, habit.id)
    return {"id": habit.id, "today_status": logs.get(today), "streak": habit_streak(db, habit, today)}


@router.post("/habits/bad/{bad_habit_id}/slip")
def api_log_bad_habit_slip(
    bad_habit_id: int,
    body: BadHabitSlipIn,
    user: User = Depends(get_api_user),
    db: Session = Depends(get_session),
):
    bad_habit = db.get(BadHabit, bad_habit_id)
    if not bad_habit or bad_habit.uid != user.id:
        raise HTTPException(status_code=404)
    today = today_for(user)
    log_bad_habit_slip(db, bad_habit.id, today, body.trigger_id, datetime.now(timezone.utc))
    clean = clean_duration(db, bad_habit, datetime.now(timezone.utc))
    return {"id": bad_habit.id, "clean_days": clean.days, "clean_hours": clean.seconds // 3600}


@router.post("/habits/{habit_id}/deactivate")
def api_deactivate_habit(habit_id: int, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    habit = db.get(Habit, habit_id)
    if not habit or habit.uid != user.id:
        raise HTTPException(status_code=404)
    habit.active = False
    db.add(habit)
    db.commit()
    return {"ok": True}


@router.post("/habits/bad/{bad_habit_id}/deactivate")
def api_deactivate_bad_habit(bad_habit_id: int, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    bad_habit = db.get(BadHabit, bad_habit_id)
    if not bad_habit or bad_habit.uid != user.id:
        raise HTTPException(status_code=404)
    bad_habit.active = False
    db.add(bad_habit)
    db.commit()
    return {"ok": True}


# ----------------------------------------------- addhab: каталог полезных


@router.get("/habits/catalog")
def api_habits_catalog():
    catalog = load_habit_catalog()
    by_sphere: dict[str, list[dict]] = {s.id: [] for s in SPHERES}
    for item in catalog:
        row = item.model_dump()
        for sphere_id in item.spheres:
            by_sphere.setdefault(sphere_id, []).append(row)
    return {"by_sphere": by_sphere}


class HabitAddIn(BaseModel):
    catalog_id: str = ""
    custom_title: str = ""
    time_pref: str = "exact"
    exact_time: str = ""
    days: list[int] = []


@router.post("/habits")
def api_add_habit(body: HabitAddIn, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    item = habit_item_by_id(body.catalog_id) if body.catalog_id else None
    if item:
        title = item.title
        duration = item.duration_min
        minimal = item.minimal
        spheres = item.spheres
        pref = body.time_pref if body.time_pref in ("morning", "day", "evening", "exact") else item.time_pref
    elif body.custom_title.strip():
        title = body.custom_title.strip()
        duration = 10
        minimal = "2 минуты"
        spheres = []
        pref = body.time_pref if body.time_pref in ("morning", "day", "evening", "exact") else "exact"
    else:
        raise HTTPException(status_code=422, detail="catalog_id_or_custom_title_required")

    habit = Habit(
        uid=user.id,
        catalog_id=body.catalog_id or None,
        title=title,
        spheres_json=json.dumps(spheres),
        days_json=json.dumps(sorted(set(body.days)) or ALL_WEEKDAYS),
        time_pref=pref,
        exact_time=body.exact_time or None,
        duration_min=duration,
        minimal_version=minimal,
    )
    db.add(habit)
    db.commit()
    db.refresh(habit)
    return {"id": habit.id}


# ------------------------------------------- replace: каталог плохих + триггеры


@router.get("/habits/bad/catalog")
def api_bad_habits_catalog():
    triggers, catalog = load_bad_habit_catalog()
    return {"triggers": [t.model_dump() for t in triggers], "catalog": [c.model_dump() for c in catalog]}


class BadHabitAddIn(BaseModel):
    catalog_id: str = ""
    custom_title: str = ""
    triggers: list[str] = []
    baseline_per_day: float = 1
    unit: str = "times"


@router.post("/habits/bad")
def api_add_bad_habit(body: BadHabitAddIn, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    item = bad_habit_item_by_id(body.catalog_id) if body.catalog_id else None
    title = item.title if item else body.custom_title.strip()
    if not title:
        raise HTTPException(status_code=422, detail="catalog_id_or_custom_title_required")

    final_unit = item.unit if item else (body.unit if body.unit in ("times", "minutes") else "times")
    target = max(0.0, body.baseline_per_day * 0.85)

    bad_habit = BadHabit(
        uid=user.id,
        catalog_id=body.catalog_id or None,
        title=title,
        triggers_json=json.dumps(body.triggers or (item.triggers if item else [])),
        replacement_id=item.replacement_id if item else None,
        baseline_per_day=body.baseline_per_day,
        target_per_day=target,
        unit=final_unit,
    )
    db.add(bad_habit)
    db.commit()
    db.refresh(bad_habit)
    return {"id": bad_habit.id}
