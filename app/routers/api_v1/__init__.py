"""/api/v1/* — JSON-слой поверх существующих сервисов (Этап 1 newfront,
PROMPT.md). Старые Jinja2-роуты (app/routers/*) не трогаем и не удаляем —
старый интерфейс должен продолжать работать до приёмки нового."""

from fastapi import APIRouter

from app.routers.api_v1 import cards, focus, goals, habits, method, onboarding, profile, sphere, team, today, week

router = APIRouter()
router.include_router(today.router, tags=["api_v1:today"])
router.include_router(habits.router, tags=["api_v1:habits"])
router.include_router(profile.router, tags=["api_v1:profile"])
router.include_router(onboarding.router, tags=["api_v1:onboarding"])
router.include_router(week.router, tags=["api_v1:week"])
router.include_router(goals.router, tags=["api_v1:goals"])
router.include_router(focus.router, tags=["api_v1:focus"])
router.include_router(cards.router, tags=["api_v1:cards"])
router.include_router(team.router, tags=["api_v1:team"])
router.include_router(sphere.router, tags=["api_v1:sphere"])
router.include_router(method.router, tags=["api_v1:method"])
