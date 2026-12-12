"""
GET/POST /api/v1/onboarding/* (Этап 4 BUILD.md) — JSON-обёртка над тем же
черновиком, что и app/routers/onboarding.py (`request.session["onboarding"]`,
обычная cookie-сессия). Намеренно НЕ использует get_api_user/initData:
шаги онбординга и в Jinja2-версии не требуют вошедшего пользователя — это
и есть ответ на развилку "гостевая авторизация" из ARCHITECTURE.md §5,
см. DECISIONS.md. Регистрация (создание User) — отдельный эндпоинт в конце,
переиспользует ту же логику, что auth.py::register_submit.
"""

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlmodel import Session, select

from app.auth import get_current_user, hash_password
from app.routers.api_v1.deps import get_api_user
from app.database import get_session
from app.i18n import translate
from app.models import Profile, User
from app.newlife import point_a
from app.newlife.goal_catalog import goal_meta
from app.newlife.potential_catalog import load_potential_catalog
from app.newlife.spheres import SPHERE_BY_ID, SPHERES
from app.routers.onboarding import HEALTH_CHECK_TEMPLATES, MAX_ACTIVE_SEASONS, MIN_AGE
from app.seasons import engine
from app.seasons_library.loader import get_template, load_library
from app.services.events import log_event_safe
from app.services.newlife_onboarding import (
    CHRONOTYPE_OPTIONS,
    COMMITMENT_CATEGORIES,
    CONSTRAINT_OPTIONS,
    DAILY_MINUTES_OPTIONS,
    OBSTACLE_OPTIONS,
    SLEEP_TIME_OPTIONS,
    WAKE_TIME_OPTIONS,
    WOOP_PLANS,
    create_profile_from_draft,
    has_completed_profile,
)
from app.services.seasons import create_season, get_active_seasons, get_or_create_wave, wave_composition_count
from app.services.usertime import today_for

router = APIRouter(prefix="/onboarding")

MIN_SPHERES = 1
MAX_SPHERES = 3


def _draft(request: Request) -> dict:
    return request.session.setdefault("onboarding", {})


def _save(request: Request, draft: dict) -> None:
    request.session["onboarding"] = draft


def _lang(request: Request) -> str:
    lang = request.query_params.get("lang")
    return lang if lang in ("ru", "uz") else "ru"


def _template_out(template, lang: str) -> dict:
    title = template.title_uz if lang == "uz" and template.title_uz else template.title
    return {
        "id": template.id,
        "title": title,
        "lengths": template.lengths,
        "target_default": template.target_default,
        "baseline_prompt": template.baseline_test.prompt,
        "baseline_min": template.baseline_test.min,
        "baseline_max": template.baseline_test.max,
        "days_per_week": len(template.schedule.train_days),
        "minutes_per_day": template.schedule.minutes,
    }


@router.get("/state")
def api_onboarding_state(user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    """Сохранён для обратной совместимости с test_api_v1.py и любых старых
    вызовов — завершил ли вошедший пользователь точку А."""
    profile = db.exec(select(Profile).where(Profile.uid == user.id)).first()
    return {"completed": has_completed_profile(profile)}


@router.get("/philosophy")
def api_philosophy(request: Request, db: Session = Depends(get_session), user: Optional[User] = Depends(get_current_user)):
    if user:
        profile = db.exec(select(Profile).where(Profile.uid == user.id)).first()
        if has_completed_profile(profile):
            return {"redirect": "goal"}
    log_event_safe(db, "onboarding_started")
    request.session["onboarding"] = {}
    return {"redirect": None}


@router.get("/spheres")
def api_spheres_form(request: Request, lang: str = Depends(_lang)):
    draft = _draft(request)
    spheres = [{"id": s.id, "name": translate(lang, f"sphere.{s.id}.name"), "color": s.color} for s in SPHERES]
    return {"spheres": spheres, "selected": draft.get("spheres", []), "min": MIN_SPHERES, "max": MAX_SPHERES}


class SpheresIn(BaseModel):
    sphere_ids: list[str] = []


@router.post("/spheres")
def api_spheres_submit(body: SpheresIn, request: Request):
    draft = _draft(request)
    chosen = [s for s in body.sphere_ids if s in SPHERE_BY_ID][:MAX_SPHERES]
    if not chosen:
        chosen = ["body"]
    draft["spheres"] = chosen
    draft["sphere_level_idx"] = 0
    draft["sphere_levels"] = {}
    _save(request, draft)
    return {"next": "sphere-level"}


@router.get("/sphere-level")
def api_sphere_level_form(request: Request, lang: str = Depends(_lang)):
    draft = _draft(request)
    spheres = draft.get("spheres") or []
    idx = draft.get("sphere_level_idx", 0)
    if idx >= len(spheres):
        return {"done": True, "next": "goal"}
    sphere_id = spheres[idx]
    question = point_a.question_for(sphere_id)
    return {
        "done": False,
        "sphere": {"id": sphere_id, "name": translate(lang, f"sphere.{sphere_id}.name")},
        "prompt": question.prompt,
        "options": [{"index": i, "label": o.label} for i, o in enumerate(question.options)],
        "step": idx + 1,
        "total": len(spheres),
    }


class SphereLevelIn(BaseModel):
    option_index: Optional[int] = None


@router.post("/sphere-level")
def api_sphere_level_submit(body: SphereLevelIn, request: Request):
    draft = _draft(request)
    spheres = draft.get("spheres") or []
    idx = draft.get("sphere_level_idx", 0)
    if idx < len(spheres):
        sphere_id = spheres[idx]
        level = point_a.level_for_answer(sphere_id, body.option_index) if body.option_index is not None else None
        levels = draft.get("sphere_levels", {})
        levels[sphere_id] = level if level is not None else 4
        draft["sphere_levels"] = levels
    draft["sphere_level_idx"] = idx + 1
    _save(request, draft)
    done = draft["sphere_level_idx"] >= len(spheres)
    return {"next": "goal" if done else "sphere-level"}


@router.get("/goal")
def api_goal_picker(
    request: Request, lang: str = Depends(_lang), db: Session = Depends(get_session), user: Optional[User] = Depends(get_current_user)
):
    draft = _draft(request)
    chosen_spheres = draft.get("spheres") or []

    hidden_ids: set[str] = set()
    if user:
        profile = db.exec(select(Profile).where(Profile.uid == user.id)).first()
        if profile:
            if profile.is_pregnant:
                hidden_ids |= {"fat_loss_safe", "muscle_gain"}
            if profile.disordered_eating_signal:
                hidden_ids |= {"fat_loss_safe", "nutrition"}

    tiles = []
    for t in load_library().values():
        entry = goal_meta(t.id)
        if entry is None or entry.id in hidden_ids:
            continue
        if chosen_spheres and entry.sphere not in chosen_spheres:
            continue
        tiles.append({"id": t.id, "title": entry.title.text(lang), "sphere": entry.sphere, "lengths": t.lengths})

    sphere_order = {s: i for i, s in enumerate(chosen_spheres)}
    tiles.sort(key=lambda tile: (sphere_order.get(tile["sphere"], 99), tile["id"]))
    return {"tiles": tiles}


class GoalIn(BaseModel):
    template_id: str


@router.post("/goal")
def api_goal_submit(body: GoalIn, request: Request):
    draft = _draft(request)
    draft["template_id"] = body.template_id
    _save(request, draft)
    next_step = "health" if body.template_id in HEALTH_CHECK_TEMPLATES else "baseline"
    return {"next": next_step}


@router.post("/goal/skip")
def api_goal_skip(request: Request):
    draft = _draft(request)
    draft.pop("template_id", None)
    _save(request, draft)
    return {"next": "mode"}


@router.get("/health")
def api_health_form(request: Request):
    draft = _draft(request)
    if draft.get("template_id") not in HEALTH_CHECK_TEMPLATES:
        return {"redirect": "goal"}
    return {"redirect": None}


class HealthIn(BaseModel):
    height_cm: int
    weight_kg: float
    birth_year: int
    has_medical_diagnosis: bool = False
    is_pregnant: bool = False
    disordered_eating_signal: bool = False


@router.post("/health")
def api_health_submit(body: HealthIn, request: Request):
    draft = _draft(request)
    template_id = draft.get("template_id")
    if template_id not in HEALTH_CHECK_TEMPLATES:
        return {"redirect": "goal"}

    if date.today().year - body.birth_year < MIN_AGE:
        return {"blocked": "age_limit"}
    if body.is_pregnant:
        return {"blocked": "pregnancy"}

    if template_id == "fat_loss_safe":
        nominal_target = body.weight_kg - get_template(template_id).target_default
        if not engine.meets_fat_loss_eligibility(body.weight_kg, body.height_cm, nominal_target):
            return {"blocked": "bmi"}
        if engine.has_eating_disorder_signal(body.weight_kg, body.height_cm, nominal_target, body.disordered_eating_signal):
            return {"blocked": "eating_signal"}

    draft["height_cm"] = body.height_cm
    draft["weight_kg"] = body.weight_kg
    draft["birth_year"] = body.birth_year
    draft["has_medical_diagnosis"] = body.has_medical_diagnosis
    draft["is_pregnant"] = body.is_pregnant
    draft["disordered_eating_signal"] = body.disordered_eating_signal

    if template_id in ("fat_loss_safe", "muscle_gain"):
        draft["baseline_value"] = body.weight_kg

    _save(request, draft)
    next_step = "schedule" if template_id == "fat_loss_safe" else "baseline"
    return {"blocked": None, "next": next_step}


@router.get("/baseline")
def api_baseline_form(request: Request, lang: str = Depends(_lang)):
    draft = _draft(request)
    template_id = draft.get("template_id")
    if not template_id:
        return {"redirect": "goal"}
    return {"redirect": None, "template": _template_out(get_template(template_id), lang)}


class BaselineIn(BaseModel):
    value: float


@router.post("/baseline")
def api_baseline_submit(body: BaselineIn, request: Request):
    draft = _draft(request)
    template_id = draft.get("template_id")
    if not template_id:
        return {"redirect": "goal"}
    template = get_template(template_id)
    if body.value < template.baseline_test.min or body.value > template.baseline_test.max:
        return {"error": "onboarding.error_baseline_range"}

    if template_id == "muscle_gain":
        draft["secondary_baseline_value"] = body.value
    else:
        draft["baseline_value"] = body.value
    _save(request, draft)
    return {"error": None, "next": "schedule"}


@router.get("/schedule")
def api_schedule_form(request: Request, lang: str = Depends(_lang)):
    draft = _draft(request)
    template_id = draft.get("template_id")
    if not template_id or "baseline_value" not in draft:
        return {"redirect": "goal"}
    return {"redirect": None, "template": _template_out(get_template(template_id), lang)}


class ScheduleIn(BaseModel):
    length_days: int


@router.post("/schedule")
def api_schedule_submit(body: ScheduleIn, request: Request):
    draft = _draft(request)
    template_id = draft.get("template_id")
    if not template_id:
        return {"redirect": "goal"}
    template = get_template(template_id)
    length_days = body.length_days if body.length_days in template.lengths else template.lengths[0]
    draft["length_days"] = length_days
    _save(request, draft)
    return {"next": "mode"}


@router.get("/mode")
def api_mode_form(request: Request):
    draft = _draft(request)
    return {
        "wake_options": WAKE_TIME_OPTIONS,
        "sleep_options": SLEEP_TIME_OPTIONS,
        "wake_selected": draft.get("wake_time", "07:00"),
        "sleep_selected": draft.get("sleep_time", "23:00"),
    }


class ModeIn(BaseModel):
    wake_time: str = "07:00"
    sleep_time: str = "23:00"


@router.post("/mode")
def api_mode_submit(body: ModeIn, request: Request):
    draft = _draft(request)
    draft["wake_time"] = body.wake_time if body.wake_time in WAKE_TIME_OPTIONS else "07:00"
    draft["sleep_time"] = body.sleep_time if body.sleep_time in SLEEP_TIME_OPTIONS else "23:00"
    _save(request, draft)
    return {"next": "commitments"}


@router.get("/commitments")
def api_commitments_form(request: Request, lang: str = Depends(_lang)):
    draft = _draft(request)
    return {
        "categories": [{"id": c, "label": translate(lang, f"onboarding.commitments_category_{c}")} for c in COMMITMENT_CATEGORIES],
        "commitments": draft.get("commitments", []),
    }


class CommitmentAddIn(BaseModel):
    title: str
    category: str = "other"
    weekdays: list[int] = []
    start_time: str
    end_time: str


@router.post("/commitments")
def api_commitments_add(body: CommitmentAddIn, request: Request):
    draft = _draft(request)
    commitments = draft.get("commitments", [])
    commitments.append(
        {
            "title": body.title.strip(),
            "category": body.category if body.category in COMMITMENT_CATEGORIES else "other",
            "weekdays": sorted({d for d in body.weekdays if 1 <= d <= 7}),
            "start_time": body.start_time,
            "end_time": body.end_time,
        }
    )
    draft["commitments"] = commitments
    _save(request, draft)
    return {"commitments": commitments}


@router.post("/commitments/remove")
def api_commitments_remove(request: Request, index: int):
    draft = _draft(request)
    commitments = draft.get("commitments", [])
    if 0 <= index < len(commitments):
        commitments.pop(index)
    draft["commitments"] = commitments
    _save(request, draft)
    return {"commitments": commitments}


class CommitmentsDoneIn(BaseModel):
    commute_minutes: int = 0


@router.post("/commitments/done")
def api_commitments_done(body: CommitmentsDoneIn, request: Request):
    draft = _draft(request)
    draft["commute_minutes"] = body.commute_minutes if body.commute_minutes in (0, 30, 60, 90) else 0
    _save(request, draft)
    return {"next": "daily-minutes"}


@router.get("/daily-minutes")
def api_daily_minutes_form(request: Request):
    draft = _draft(request)
    return {"options": DAILY_MINUTES_OPTIONS, "selected": draft.get("daily_minutes", 30)}


class DailyMinutesIn(BaseModel):
    daily_minutes: int = 30


@router.post("/daily-minutes")
def api_daily_minutes_submit(body: DailyMinutesIn, request: Request):
    draft = _draft(request)
    draft["daily_minutes"] = body.daily_minutes if body.daily_minutes in DAILY_MINUTES_OPTIONS else 30
    _save(request, draft)
    return {"next": "chronotype"}


@router.get("/chronotype")
def api_chronotype_form(request: Request, lang: str = Depends(_lang)):
    draft = _draft(request)
    return {
        "options": [{"id": c, "label": translate(lang, f"onboarding.chronotype_{c}")} for c in CHRONOTYPE_OPTIONS],
        "selected": draft.get("chronotype", "varies"),
    }


class ChronotypeIn(BaseModel):
    chronotype: str = "varies"


@router.post("/chronotype")
def api_chronotype_submit(body: ChronotypeIn, request: Request):
    draft = _draft(request)
    draft["chronotype"] = body.chronotype if body.chronotype in CHRONOTYPE_OPTIONS else "varies"
    _save(request, draft)
    return {"next": "constraints"}


@router.get("/constraints")
def api_constraints_form(request: Request, lang: str = Depends(_lang)):
    draft = _draft(request)
    return {
        "options": [{"id": c, "label": translate(lang, f"onboarding.constraint_{c}")} for c in CONSTRAINT_OPTIONS],
        "selected": draft.get("constraints", []),
    }


class ConstraintsIn(BaseModel):
    constraints: list[str] = []


@router.post("/constraints")
def api_constraints_submit(body: ConstraintsIn, request: Request):
    draft = _draft(request)
    draft["constraints"] = [c for c in body.constraints if c in CONSTRAINT_OPTIONS]
    _save(request, draft)
    return {"next": "woop"}


@router.get("/woop")
def api_woop_form(request: Request, lang: str = Depends(_lang)):
    draft = _draft(request)
    obstacle = draft.get("main_obstacle")
    plan_options = WOOP_PLANS.get(obstacle, []) if obstacle else []
    return {
        "obstacle_options": [{"id": o, "label": translate(lang, f"onboarding.obstacle_{o}")} for o in OBSTACLE_OPTIONS],
        "obstacle": obstacle,
        "plan_options": [{"id": p, "label": translate(lang, f"onboarding.plan_{p}")} for p in plan_options],
    }


class WoopObstacleIn(BaseModel):
    main_obstacle: str


@router.post("/woop/obstacle")
def api_woop_obstacle_submit(body: WoopObstacleIn, request: Request):
    draft = _draft(request)
    draft["main_obstacle"] = body.main_obstacle if body.main_obstacle in OBSTACLE_OPTIONS else None
    _save(request, draft)
    return {"ok": True}


class WoopPlanIn(BaseModel):
    plan: Optional[str] = None


@router.post("/woop")
def api_woop_submit(body: WoopPlanIn, request: Request):
    draft = _draft(request)
    draft["woop_plan"] = body.plan
    _save(request, draft)
    return {"next": "potential"}


@router.get("/potential")
def api_potential(request: Request, lang: str = Depends(_lang)):
    draft = _draft(request)
    chosen_spheres = draft.get("spheres") or []
    cards = []
    for goal_id, entry in load_potential_catalog().items():
        meta = goal_meta(goal_id)
        if meta is None or meta.sphere not in chosen_spheres:
            continue
        cards.append(
            {
                "title": meta.title.text(lang),
                "sphere": meta.sphere,
                "day_30": entry.day_30.text(lang) if entry.day_30 else None,
                "day_60": entry.day_60.text(lang) if entry.day_60 else None,
                "day_90": entry.day_90.text(lang) if entry.day_90 else None,
            }
        )
    sphere_order = {s: i for i, s in enumerate(chosen_spheres)}
    cards.sort(key=lambda c: sphere_order.get(c["sphere"], 99))
    return {"cards": cards, "next": "trailer"}


@router.get("/trailer")
def api_trailer(
    request: Request, lang: str = Depends(_lang), db: Session = Depends(get_session), user: Optional[User] = Depends(get_current_user)
):
    draft = _draft(request)
    template_id = draft.get("template_id")
    has_goal = bool(template_id and "baseline_value" in draft and "length_days" in draft)

    goal_ctx: dict = {}
    if has_goal:
        template = get_template(template_id)
        today = date.today()
        week_bucket = engine.week_bucket_start(today)
        phase = engine.select_starting_phase(template, draft["baseline_value"])
        wave = get_or_create_wave(db, week_bucket, template_id)
        composition = wave_composition_count(db, wave.id)
        log_event_safe(db, "trailer_shown", meta={"template_id": template_id})
        forecast = engine.forecast_by_plan(
            current_value=draft["baseline_value"],
            remaining_sessions=round(draft["length_days"] / 7 * len(template.schedule.train_days)),
            expected_progress_per_session=phase.days[0].expected_progress,
            adherence=1.0,
        )
        goal_ctx = {
            "template": _template_out(template, lang),
            "length_days": draft["length_days"],
            "team_count": composition,
            "forecast": round(forecast, 1),
        }

    active_count = len(get_active_seasons(db, user.id)) if user else 0
    sphere_levels = {sid: lvl for sid, lvl in draft.get("sphere_levels", {}).items() if sid in SPHERE_BY_ID}

    return {
        "has_goal": has_goal,
        "sphere_levels": [
            {"id": sid, "name": translate(lang, f"sphere.{sid}.name"), "level": lvl} for sid, lvl in sphere_levels.items()
        ],
        "commitments": draft.get("commitments", []),
        "wake_time": draft.get("wake_time"),
        "sleep_time": draft.get("sleep_time"),
        "logged_in": bool(user),
        "can_start": active_count < MAX_ACTIVE_SEASONS,
        **goal_ctx,
    }


class RegisterIn(BaseModel):
    name: str
    birth_year: int
    email: str
    login: str
    password: str
    timezone: str = "Asia/Tashkent"


@router.post("/register")
def api_register(body: RegisterIn, request: Request, db: Session = Depends(get_session)):
    """То же, что auth.py::register_submit (тот же хэш пароля, та же точка А
    из черновика, тот же старт сезона), но JSON вместо редиректа — ставит
    ту же сессионную куку user_id, дальше /api/v1/* аутентифицируется
    обычным get_current_user, initData тут не участвует."""
    if date.today().year - body.birth_year < MIN_AGE:
        raise HTTPException(status_code=422, detail="age_limit")

    existing = db.exec(select(User).where((User.email == body.email) | (User.login == body.login))).first()
    if existing:
        raise HTTPException(status_code=409, detail="taken")

    draft = _draft(request)
    user = User(
        name=body.name,
        birth_year=body.birth_year,
        email=body.email,
        login=body.login,
        password_hash=hash_password(body.password),
        timezone=body.timezone,
        height_cm=draft.get("height_cm"),
        telegram_user_id=request.session.get("telegram_pending_id"),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    request.session.pop("telegram_pending_id", None)
    request.session["user_id"] = user.id
    log_event_safe(db, "signup", uid=user.id)

    create_profile_from_draft(db, user.id, draft)

    season_id = None
    if draft.get("template_id") and "baseline_value" in draft and "length_days" in draft:
        entry = goal_meta(draft["template_id"])
        season = create_season(
            db,
            uid=user.id,
            template_id=draft["template_id"],
            length_days=draft["length_days"],
            baseline_value=draft["baseline_value"],
            reference_date=today_for(user),
            secondary_baseline_value=draft.get("secondary_baseline_value"),
            sphere_id=entry.sphere if entry else None,
        )
        log_event_safe(db, "season_started", uid=user.id, season_id=season.id)
        season_id = season.id
        request.session["current_season_id"] = season.id

    request.session.pop("onboarding", None)
    return {"user_id": user.id, "season_id": season_id}


@router.post("/start")
def api_start_for_existing_user(request: Request, user: User = Depends(get_current_user), db: Session = Depends(get_session)):
    if not user:
        raise HTTPException(status_code=401, detail="unauthorized")
    draft = _draft(request)
    template_id = draft.get("template_id")
    if not template_id or "baseline_value" not in draft or "length_days" not in draft:
        raise HTTPException(status_code=400, detail="incomplete_draft")
    if len(get_active_seasons(db, user.id)) >= MAX_ACTIVE_SEASONS:
        raise HTTPException(status_code=409, detail="too_many_active")

    if any(k in draft for k in ("has_medical_diagnosis", "is_pregnant", "disordered_eating_signal")):
        profile = db.exec(select(Profile).where(Profile.uid == user.id)).first()
        if profile:
            profile.has_medical_diagnosis = draft.get("has_medical_diagnosis", profile.has_medical_diagnosis)
            profile.is_pregnant = draft.get("is_pregnant", profile.is_pregnant)
            profile.disordered_eating_signal = draft.get("disordered_eating_signal", profile.disordered_eating_signal)
            db.add(profile)
            db.commit()

    entry = goal_meta(template_id)
    season = create_season(
        db,
        uid=user.id,
        template_id=template_id,
        length_days=draft["length_days"],
        baseline_value=draft["baseline_value"],
        reference_date=today_for(user),
        secondary_baseline_value=draft.get("secondary_baseline_value"),
        sphere_id=entry.sphere if entry else None,
    )
    log_event_safe(db, "season_started", uid=user.id, season_id=season.id)
    request.session.pop("onboarding", None)
    request.session["current_season_id"] = season.id
    return {"season_id": season.id}
