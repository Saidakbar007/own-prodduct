"""Контент экрана "Сфера" для всех 11 сфер (INTEGRATE.md, content/sphere_pages/).

Намеренно ОТДЕЛЬНАЯ папка от `content/spheres/` — та уже занята каталогом
ЦЕЛЕЙ (PRD 1.0, схема `sphere: ..., goals: [...]`, загрузчик
`app/newlife/goal_catalog.py`). Новый контент — другая сущность: один
"путёвый" документ НА СФЕРУ ЦЕЛИКОМ (этапы/задача дня/гид/ошибки/прогноз/
источники для самого экрана "Сфера"), не список целей с метриками.
Копировать входные YAML поверх `content/spheres/*.yaml` означало бы
затереть каталог 67 целей всех 11 сфер — решение зафиксировано в
DECISIONS.md.
"""

from functools import lru_cache
from pathlib import Path
from typing import Literal, Optional

import yaml
from pydantic import BaseModel, Field

from app.newlife.spheres import SPHERE_IDS

_CONTENT_DIR = Path(__file__).resolve().parent.parent.parent / "content" / "sphere_pages"


class StageOut(BaseModel):
    n: int
    title: str
    criterion: str


class TodayTaskOut(BaseModel):
    title: str
    detail: str


class OutlookItemOut(BaseModel):
    period: int
    value: str


class OutlookOut(BaseModel):
    kind: Literal["measurable", "observable"]
    items: list[OutlookItemOut] = Field(min_length=1)
    note: str


class SourceOut(BaseModel):
    title: str
    year: Optional[int] = None
    url: str


class WhyOut(BaseModel):
    text: str


class SpherePage(BaseModel):
    id: str
    name: str
    level_rule: str
    stages: list[StageOut] = Field(min_length=1)
    today_task: TodayTaskOut
    how_to: list[str] = Field(min_length=1)
    mistakes: list[str] = Field(min_length=1)
    outlook: OutlookOut
    why: WhyOut
    sources: list[SourceOut] = Field(default_factory=list)


def _load_file(path: Path) -> SpherePage:
    try:
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
    except yaml.YAMLError as e:
        raise ValueError(f"content/sphere_pages/{path.name}: не удалось разобрать YAML — {e}") from e
    try:
        return SpherePage.model_validate(data)
    except Exception as e:  # noqa: BLE001 — хотим понятную ошибку с именем файла, не голый pydantic traceback
        raise ValueError(f"content/sphere_pages/{path.name}: не прошла валидация схемы — {e}") from e


@lru_cache(maxsize=1)
def load_sphere_pages() -> dict[str, SpherePage]:
    """Загружает и валидирует все content/sphere_pages/*.yaml. Кэш в памяти
    процесса (lru_cache) — одна загрузка за весь запуск, как у остальных
    каталогов (`habit_catalog.py`). Понятная ошибка с именем файла и sphere_id
    при опечатке — не тихий пропуск и не голый traceback pydantic."""
    pages: dict[str, SpherePage] = {}
    for path in sorted(_CONTENT_DIR.glob("*.yaml")):
        page = _load_file(path)
        if page.id != path.stem:
            raise ValueError(f"content/sphere_pages/{path.name}: id '{page.id}' не совпадает с именем файла")
        if page.id not in SPHERE_IDS:
            raise ValueError(f"content/sphere_pages/{path.name}: id '{page.id}' не входит в SPHERE_IDS ({SPHERE_IDS})")
        if page.id in pages:
            raise ValueError(f"content/sphere_pages/{path.name}: повторный id '{page.id}'")
        pages[page.id] = page

    missing = [s for s in SPHERE_IDS if s not in pages]
    if missing:
        raise ValueError(f"content/sphere_pages/: нет файлов для сфер {missing}")
    return pages


def get_sphere_page(sphere_id: str) -> Optional[SpherePage]:
    return load_sphere_pages().get(sphere_id)
