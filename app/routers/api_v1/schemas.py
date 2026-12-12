"""Pydantic-схемы входных тел запросов /api/v1/* (Этап 1 newfront). Ответы
собираются обычными dict — см. router-файлы; схемы здесь только там, где
нужна настоящая валидация (422 на плохом вводе), а не просто чтение."""

from pydantic import BaseModel, Field


class CheckinIn(BaseModel):
    energy: int = Field(ge=1, le=5)
    stress: int = Field(ge=1, le=5)
    mood: int = Field(ge=1, le=5)


class HabitLogIn(BaseModel):
    status: str = Field(pattern="^(done|minimal)$")


class BadHabitSlipIn(BaseModel):
    trigger_id: str | None = None
