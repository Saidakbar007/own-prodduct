"""GET /api/v1/profile/wheel (Этап 1 newfront) — колесо жизни (11 сфер),
нужно для прототипа Вселенной (Этап 3): уровень и активность сферы на
каждой планете. Та же выборка, что app/routers/profile.py::wheel_page."""

from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from app.database import get_session
from app.i18n import translate
from app.models import SphereState, User
from app.newlife.spheres import SPHERES, has_goal_catalog
from app.routers.api_v1.deps import get_api_user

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
