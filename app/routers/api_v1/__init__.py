"""/api/v1/* — JSON-слой поверх существующих сервисов (Этап 1 newfront,
PROMPT.md). Старые Jinja2-роуты (app/routers/*) не трогаем и не удаляем —
старый интерфейс должен продолжать работать до приёмки нового."""

from fastapi import APIRouter

from app.routers.api_v1 import habits, onboarding, profile, today, week

router = APIRouter()
router.include_router(today.router, tags=["api_v1:today"])
router.include_router(habits.router, tags=["api_v1:habits"])
router.include_router(profile.router, tags=["api_v1:profile"])
router.include_router(onboarding.router, tags=["api_v1:onboarding"])
router.include_router(week.router, tags=["api_v1:week"])
