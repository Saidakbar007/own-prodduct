"""GET /api/v1/sphere/{sphere_id} (Этап 5 BUILD.md, доделано по
INTEGRATE.md) — страница сферы.

Контент этапов/задачи дня/гида/ошибок/прогноза/источников теперь есть для
ВСЕХ 11 сфер (`content/sphere_pages/*.yaml`, `app/newlife/sphere_pages.py`)
— поле `live` всегда true, заглушки "скоро" для 8 сфер убраны (INTEGRATE.md
п.4). Роудмап-«тропа» по активному сезону
(`app/routers/season.py::_build_roadmap`) по-прежнему существует только
для 3 из 11 сфер (body/mind/energy, см. _ROADMAP_SPHERES) — для них, если
есть активный сезон, бэкенд ПОВЕРХ содержимого YAML-страницы добавляет
`roadmap`/`guide`/`season_id`/`template_id` (существующая логика прогресса
остаётся главной, YAML лишь достраивает тексты — INTEGRATE.md п.3,
см. DECISIONS.md при конфликте)."""

from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session

from app.database import get_session
from app.i18n import translate
from app.models import SphereState, User
from app.newlife.goal_catalog import guide_for_display
from app.newlife.spheres import SPHERE_BY_ID, is_valid_sphere
from app.newlife.sphere_pages import get_sphere_page
from app.routers.api_v1.deps import get_api_user
from app.routers.season import _ROADMAP_SPHERES, _build_roadmap, _template_sphere
from app.services.seasons import ensure_days_built_for_today, get_active_seasons, sync_season_state
from app.services.usertime import today_for
from sqlmodel import select

router = APIRouter()


@router.get("/sphere/{sphere_id}")
def api_sphere(sphere_id: str, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    if not is_valid_sphere(sphere_id):
        raise HTTPException(status_code=404)

    state = db.exec(select(SphereState).where(SphereState.uid == user.id, SphereState.sphere_id == sphere_id)).first()
    page = get_sphere_page(sphere_id)
    base = {
        "id": sphere_id,
        "name": translate(user.language, f"sphere.{sphere_id}.name"),
        "color": SPHERE_BY_ID[sphere_id].color,
        "level": state.level if state else None,
        "live": True,
        "has_active_season": False,
        "season_id": None,
        "template_id": None,
        "roadmap": None,
        "guide": None,
        "page": page.model_dump() if page else None,
    }

    if sphere_id not in _ROADMAP_SPHERES:
        return base

    today = today_for(user)
    active = get_active_seasons(db, user.id)
    season = next((s for s in active if _template_sphere(s.template_id) == sphere_id), None)
    if not season:
        return base

    ensure_days_built_for_today(db, season, today)
    season = sync_season_state(db, season, today)
    if season.status != "active":
        return base

    today_number = max(1, (today - season.start_date).days + 1)
    base.update(
        {
            "has_active_season": True,
            "season_id": season.id,
            "template_id": season.template_id,
            "roadmap": _build_roadmap(season, today_number, user.language),
            "guide": guide_for_display(season.template_id, user.language),
        }
    )
    return base
