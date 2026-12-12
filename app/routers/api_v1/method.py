"""GET /api/v1/method/current (Этап 5 BUILD.md) — "какую карточку метода
показать сейчас". Детекторы уже существуют в app/newlife/methods.py, но
разрознены и ни один живой роут их не вызывает (ни Jinja2, ни api_v1) —
этот эндпоинт просто агрегирует существующий чистый детектор
`should_show_dont_skip_twice_nudge` над реальными логами привычек, без
новой бизнес-логики (ARCHITECTURE.md §3). Один сценарий, не все 12 методов
каталога — остальные сработки либо уже встроены в другие экраны
(intention_if_then/woop/two_minute_rule/load_progression/recovery_mode),
либо не имеют источника данных для автоматического триггера (sleep_hygiene
нужен был бы таймер засыпания, temptation_bundling — явный тег «скучно» в
причине пропуска, которого сейчас нет в форме «Был срыв»); честно не
выдумываем остальные."""

from datetime import timedelta

from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from app.database import get_session
from app.models import Habit, User
from app.newlife.methods import METHOD_BY_ID, should_show_dont_skip_twice_nudge
from app.routers.api_v1.deps import get_api_user
from app.services.habits import habit_logs_by_date
from app.services.usertime import today_for

router = APIRouter()


@router.get("/method/current")
def api_method_current(user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    today = today_for(user)
    yesterday = today - timedelta(days=1)
    habits = db.exec(select(Habit).where(Habit.uid == user.id, Habit.active.is_(True))).all()

    for habit in habits:
        if habit.created_at.date() > yesterday:
            continue  # вчера привычки ещё не было — пропуска не было, нечего нуджить
        logs = habit_logs_by_date(db, habit.id)
        yesterday_status = logs.get(yesterday)
        if logs.get(today):
            continue
        if should_show_dont_skip_twice_nudge(yesterday_status):
            method = METHOD_BY_ID["dont_skip_twice"]
            return {
                "available": True,
                "method_id": method.id,
                "name": method.name,
                "source": method.source,
                "habit_id": habit.id,
                "habit_title": habit.title,
                "minimal_version": habit.minimal_version,
            }

    return {"available": False}
