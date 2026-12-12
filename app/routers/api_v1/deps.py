"""
Авторизация запросов /api/v1/* (Этап 1 newfront, PROMPT.md): та же
cookie-сессия, что у Jinja2-роутов, ИЛИ заголовок `X-Telegram-Init-Data`
для вызовов из Telegram Mini App — initData проверяется HMAC-подписью по
токену бота (app/services/telegram_auth.py, уже используется в
app/routers/telegram.py), клиенту не доверяем ни при каких условиях.

Telegram initData без привязанного аккаунта (нет User.telegram_user_id с
таким id) не создаёт пользователя здесь — привязка остаётся через
существующий /telegram/link (вне API), иначе это было бы отдельным,
непроверенным путём регистрации.
"""

import os

from fastapi import Depends, HTTPException, Request
from sqlmodel import Session, select

from app.auth import get_current_user
from app.database import get_session
from app.models import User
from app.services.telegram_auth import telegram_user_from_init_data, verify_init_data

INIT_DATA_HEADER = "X-Telegram-Init-Data"


def get_api_user(request: Request, db: Session = Depends(get_session)) -> User:
    """Общая зависимость для всех /api/v1/* роутов. 401 вместо редиректа на
    /login — это JSON API, редирект браузерной страницы здесь неуместен."""
    user = get_current_user(request, db)
    if user:
        return user

    init_data = request.headers.get(INIT_DATA_HEADER)
    if init_data:
        bot_token = os.getenv("TELEGRAM_BOT_TOKEN", "")
        verified = verify_init_data(init_data, bot_token) if bot_token else None
        if verified:
            tg_user = telegram_user_from_init_data(verified)
            tg_id = tg_user.get("id") if tg_user else None
            if tg_id is not None:
                found = db.exec(select(User).where(User.telegram_user_id == tg_id)).first()
                if found:
                    return found

    raise HTTPException(status_code=401, detail="unauthorized")
