"""GET/POST /api/v1/week* (Этап 4 BUILD.md) — та же сборка расписания, что
app/routers/week.py, JSON вместо шаблона. Матрица Эйзенхауэра (quad) — чистая
функция из двух булевых полей, посчитана один раз здесь, не дублируется на
фронте и бэке по отдельности (ARCHITECTURE.md §3)."""

import json
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlmodel import Session

from app.database import get_session
from app.models import Commitment, ScheduleBlock, Task, User
from app.routers.api_v1.deps import get_api_user
from app.services.newlife_onboarding import COMMITMENT_CATEGORIES
from app.services.schedule_service import get_or_build_schedule_for_day, move_block, sync_schedule_for_day, week_dates
from app.services.usertime import today_for

router = APIRouter()


def _block_out(b: ScheduleBlock) -> dict:
    return {
        "id": b.id,
        "start_time": b.start_time,
        "end_time": b.end_time,
        "kind": b.kind,
        "title": b.title,
        "status": b.status,
        "moved_by_user": b.moved_by_user,
    }


@router.get("/week")
def api_week(user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    today = today_for(user)
    days = week_dates(today)
    day_rows = []
    for d in days:
        blocks = get_or_build_schedule_for_day(db, user, d)
        day_rows.append({"date": d.isoformat(), "is_today": d == today, "blocks": [_block_out(b) for b in blocks]})
    return {"days": day_rows, "categories": COMMITMENT_CATEGORIES}


class MoveBlockIn(BaseModel):
    start_time: str
    end_time: str


@router.post("/week/blocks/{block_id}/move")
def api_move_block(block_id: int, body: MoveBlockIn, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    block = db.get(ScheduleBlock, block_id)
    if not block or block.uid != user.id:
        raise HTTPException(status_code=404)
    move_block(db, block, body.start_time, body.end_time)
    return _block_out(block)


class CommitmentIn(BaseModel):
    title: str
    category: str = "other"
    weekdays: list[int] = []
    start_time: str
    end_time: str


@router.post("/week/commitments")
def api_add_commitment(body: CommitmentIn, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    if not body.title.strip() or not body.weekdays:
        raise HTTPException(status_code=422, detail="title_and_weekdays_required")
    db.add(
        Commitment(
            uid=user.id,
            title=body.title.strip(),
            category=body.category if body.category in COMMITMENT_CATEGORIES else "other",
            weekdays_json=json.dumps(sorted({w for w in body.weekdays if 1 <= w <= 7})),
            start_time=body.start_time,
            end_time=body.end_time,
        )
    )
    db.commit()
    for d in week_dates(today_for(user)):
        sync_schedule_for_day(db, user, d)
    return {"ok": True}


class TaskIn(BaseModel):
    title: str
    task_date: date
    priority: str = "plan"
    duration_min: int = 30
    start_time: Optional[str] = None
    urgent: Optional[bool] = None
    important: Optional[bool] = None


# Матрица Эйзенхауэра: срочно+важно -> do, важно -> plan, срочно -> delegate,
# ни то ни другое -> drop. Если явный priority не передан, а переданы флаги
# urgent/important — считаем здесь, чтобы фронт не дублировал таблицу решений.
def _quad_priority(urgent: Optional[bool], important: Optional[bool]) -> str:
    if urgent and important:
        return "do"
    if important:
        return "plan"
    if urgent:
        return "delegate"
    return "drop"


@router.post("/week/tasks")
def api_add_task(body: TaskIn, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    if not body.title.strip():
        raise HTTPException(status_code=422, detail="title_required")
    priority = body.priority
    if body.urgent is not None or body.important is not None:
        priority = _quad_priority(body.urgent, body.important)
    if priority not in ("do", "plan", "delegate", "drop"):
        priority = "plan"

    db.add(
        Task(
            uid=user.id,
            title=body.title.strip(),
            task_date=body.task_date,
            priority=priority,
            duration_min=body.duration_min,
            start_time=body.start_time or None,
            status="planned",
        )
    )
    db.commit()
    sync_schedule_for_day(db, user, body.task_date)
    return {"priority": priority}
