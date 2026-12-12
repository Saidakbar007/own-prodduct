"""GET/POST /api/v1/habits* (Этап 1 newfront) — те же сервисы, что
app/routers/habits.py, ответ JSON вместо шаблона."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.database import get_session
from app.models import BadHabit, Habit, User
from app.routers.api_v1.deps import get_api_user
from app.routers.api_v1.schemas import BadHabitSlipIn, HabitLogIn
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
