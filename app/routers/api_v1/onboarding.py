"""GET /api/v1/onboarding/state (Этап 1 newfront) — минимально: завершил
ли вошедший пользователь анкету (точку А), чтобы фронтенд решил, показывать
"Сегодня" или знакомство. Сам поток анкеты (12 экранов, session-черновик до
регистрации) остаётся вне /api/v1 до Этапов 4-5 — он работает для гостя без
аккаунта, а у этой зависимости (`get_api_user`) гостя не бывает (401)."""

from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from app.database import get_session
from app.models import Profile, User
from app.routers.api_v1.deps import get_api_user
from app.services.newlife_onboarding import has_completed_profile

router = APIRouter()


@router.get("/onboarding/state")
def api_onboarding_state(user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    profile = db.exec(select(Profile).where(Profile.uid == user.id)).first()
    return {"completed": has_completed_profile(profile)}
