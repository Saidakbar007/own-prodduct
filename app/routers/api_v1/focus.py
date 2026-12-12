"""GET/POST /api/v1/focus* (Этап 5 BUILD.md) — та же логика, что
app/routers/focus.py, JSON вместо шаблона."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlmodel import Session

from app.database import get_session
from app.models import User
from app.routers.api_v1.deps import get_api_user
from app.services.events import log_event_safe
from app.services.mascot import phrase_for
from app.services.seasons import ensure_days_built_for_today, get_current_season, get_day, goal_metric_for_season, sync_season_state, today_day_number
from app.services.usertime import today_for

router = APIRouter()

BLOCK_MINUTES = (5, 10, 15, 25, 50)


def _today_train_day(request: Request, user: User, db: Session):
    season = get_current_season(db, user.id, request)
    if not season:
        return None, None
    today = today_for(user)
    ensure_days_built_for_today(db, season, today)
    season = sync_season_state(db, season, today)
    day = get_day(db, season.id, today_day_number(season, today))
    return season, day


@router.get("/focus")
def api_focus(request: Request, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season, day = _today_train_day(request, user, db)
    if not season:
        return {"available": False}
    metric = goal_metric_for_season(season)
    if not metric or metric.kind != "timer":
        return {"available": False}
    if not day or day.status != "planned" or day.kind == "measure":
        return {"available": False}
    return {
        "available": True,
        "season_id": season.id,
        "block_minutes": BLOCK_MINUTES,
        "metric_unit": metric.unit,
        "is_breathing": season.template_id == "breathing_practice",
    }


class FocusCompleteIn(BaseModel):
    minutes: float
    minimal: bool = False


@router.post("/focus/complete")
def api_focus_complete(body: FocusCompleteIn, request: Request, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season, day = _today_train_day(request, user, db)
    if not season or not day or day.status != "planned":
        raise HTTPException(status_code=409, detail="no_open_day")

    day.status = "minimal" if body.minimal else "done"
    day.done_at = datetime.now(timezone.utc)
    day.logged_minutes = max(0.0, body.minutes)
    db.add(day)
    db.commit()

    event = "day_minimal" if body.minimal else "day_done"
    log_event_safe(db, event, uid=user.id, season_id=season.id)
    return {"ok": True, "mascot_phrase": phrase_for("minimal" if body.minimal else "done", user.language)}
