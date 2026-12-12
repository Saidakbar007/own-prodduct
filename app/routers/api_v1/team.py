"""GET/POST /api/v1/team* (Этап 5 BUILD.md) — та же логика, что
app/routers/squad.py, JSON вместо шаблона. "Спорим?" (challenge.py) в
этот заход не обёрнут — честно отмечено в отчёте, не выдумано."""

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel
from sqlmodel import Session, select

from app.database import get_session
from app.models import Season, SeasonDay, User
from app.routers.api_v1.deps import get_api_user
from app.routers.squad import TEAM_GATHERING_MIN_SIZE, _streak
from app.services.events import log_event_safe
from app.services.seasons import get_current_season, today_day_number
from app.services.squads import MAX_SQUAD_SIZE, active_members, add_reaction, display_name, leave_squad, my_squad_membership, reaction_count, set_anonymous
from app.services.usertime import today_for

router = APIRouter()


@router.get("/team")
def api_team(request: Request, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season = get_current_season(db, user.id, request)
    if not season:
        return {"has_season": False}

    membership = my_squad_membership(db, user.id, season.id)
    if not membership:
        return {"has_season": True, "members": [], "gathering": True, "team_size": 0, "max_squad_size": MAX_SQUAD_SIZE}

    today = today_for(user)
    members_rows = []
    for member in active_members(db, membership.squad_id):
        member_user = db.get(User, member.uid)
        member_season = db.get(Season, member.season_id)
        day_number = today_day_number(member_season, today)
        today_status = db.exec(
            select(SeasonDay.status).where(SeasonDay.season_id == member_season.id, SeasonDay.day_number == day_number)
        ).first()
        members_rows.append(
            {
                "uid": member_user.id,
                "is_me": member_user.id == user.id,
                "nick": display_name(member_user, member),
                "day_number": max(day_number, 0),
                "checked_in_today": today_status in ("done", "minimal", "rescued"),
                "streak": _streak(db, member_season.id, max(day_number, 0)),
                "reactions_today": reaction_count(db, membership.squad_id, member_user.id, today),
            }
        )
    members_rows.sort(key=lambda m: (-m["streak"], m["nick"]))

    return {
        "has_season": True,
        "members": members_rows,
        "gathering": len(members_rows) < TEAM_GATHERING_MIN_SIZE,
        "team_size": len(members_rows),
        "max_squad_size": MAX_SQUAD_SIZE,
        "anonymous": membership.anonymous,
    }


class ReactIn(BaseModel):
    to_uid: int


@router.post("/team/react")
def api_team_react(body: ReactIn, request: Request, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season = get_current_season(db, user.id, request)
    membership = my_squad_membership(db, user.id, season.id) if season else None
    if membership and add_reaction(db, membership.squad_id, user.id, body.to_uid, today_for(user)):
        log_event_safe(db, "squad_reaction", uid=user.id, season_id=season.id)
    return {"ok": True}


@router.post("/team/leave")
def api_team_leave(request: Request, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season = get_current_season(db, user.id, request)
    membership = my_squad_membership(db, user.id, season.id) if season else None
    if membership:
        leave_squad(db, user.id, membership.squad_id)
    return {"ok": True}


class AnonymousIn(BaseModel):
    anonymous: bool


@router.post("/team/anonymous")
def api_team_anonymous(body: AnonymousIn, request: Request, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    season = get_current_season(db, user.id, request)
    membership = my_squad_membership(db, user.id, season.id) if season else None
    if membership:
        set_anonymous(db, user.id, membership.squad_id, body.anonymous)
    return {"ok": True}
