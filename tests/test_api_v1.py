"""HTTP-роуты /api/v1/* (Этап 1 newfront, PROMPT.md): JSON-слой поверх
существующих сервисов — happy path, 401 без сессии/с плохой initData,
422 на плохом вводе чек-ина. Тот же паттерн регистрации, что
tests/test_habits_routes.py."""

from datetime import date, timedelta

from app.auth import hash_password
from app.models import User
from app.services.seasons import create_season

THIS_YEAR = date.today().year


def _register(client, unique, with_season=False, db_session=None):
    client.post("/onboarding/spheres", data={"sphere_ids": ["body"]})
    client.post("/onboarding/sphere-level", data={"option_index": "1"})
    client.post("/onboarding/goal/skip")
    client.post("/onboarding/mode", data={"wake_time": "07:00", "sleep_time": "23:00"})
    client.post("/onboarding/commitments", data={"action": "next"})
    client.post("/onboarding/daily-minutes", data={"daily_minutes": "30"})
    client.post("/onboarding/chronotype", data={"chronotype": "varies"})
    client.post("/onboarding/constraints", data={})
    client.post("/onboarding/woop", data={})
    client.post(
        "/register",
        data={
            "name": "Api V1", "birth_year": str(THIS_YEAR - 25), "age_confirm": "1",
            "email": f"av1-{unique}@example.com", "login": f"av1-{unique}",
            "password": "s3cret-pass", "password_confirm": "s3cret-pass", "timezone": "UTC",
        },
    )
    if with_season:
        from sqlmodel import select

        user = db_session.exec(select(User).where(User.login == f"av1-{unique}")).first()
        create_season(db_session, user.id, "pushups_50", 30, 5, date.today() - timedelta(days=1))


# ---------------------------------------------------------------------------
# Авторизация
# ---------------------------------------------------------------------------


def test_api_today_requires_auth(client):
    resp = client.get("/api/v1/today")
    assert resp.status_code == 401


def test_api_today_rejects_bad_telegram_init_data(client):
    resp = client.get("/api/v1/today", headers={"X-Telegram-Init-Data": "garbage=1&hash=deadbeef"})
    assert resp.status_code == 401


def test_api_habits_requires_auth(client):
    assert client.get("/api/v1/habits").status_code == 401


def test_api_checkin_requires_auth(client):
    resp = client.post("/api/v1/checkin", json={"energy": 3, "stress": 3, "mood": 3})
    assert resp.status_code == 401


def test_api_wheel_requires_auth(client):
    assert client.get("/api/v1/profile/wheel").status_code == 401


# ---------------------------------------------------------------------------
# Happy path
# ---------------------------------------------------------------------------


def test_api_today_happy_path_without_season(client, unique):
    _register(client, unique)
    resp = client.get("/api/v1/today")
    assert resp.status_code == 200
    body = resp.json()
    assert body["onboarding_required"] is False
    assert body["season"] is None
    assert body["checkin"] is None
    assert isinstance(body["schedule"], list)
    assert isinstance(body["good_habits"], list)
    assert isinstance(body["sphere_tree"]["nodes"], list)
    assert len(body["week_bars"]) == 7


def test_api_today_includes_season_when_active(client, unique, db_session):
    _register(client, unique, with_season=True, db_session=db_session)
    resp = client.get("/api/v1/today")
    assert resp.status_code == 200
    season = resp.json()["season"]
    assert season is not None
    assert season["template_id"] == "pushups_50"
    assert season["status"] == "active"
    assert season["day_number"] >= 1


def test_api_checkin_happy_path_and_reflected_in_today(client, unique):
    _register(client, unique)
    resp = client.post("/api/v1/checkin", json={"energy": 4, "stress": 2, "mood": 5})
    assert resp.status_code == 200
    assert resp.json() == {"energy": 4, "stress": 2, "mood": 5}

    today = client.get("/api/v1/today").json()
    assert today["checkin"] == {"energy": 4, "stress": 2, "mood": 5}


def test_api_checkin_rejects_out_of_range_values(client, unique):
    _register(client, unique)
    resp = client.post("/api/v1/checkin", json={"energy": 9, "stress": 2, "mood": 5})
    assert resp.status_code == 422


def test_api_checkin_rejects_missing_field(client, unique):
    _register(client, unique)
    resp = client.post("/api/v1/checkin", json={"energy": 3, "stress": 2})
    assert resp.status_code == 422


def test_api_habits_add_and_log(client, unique, db_session):
    _register(client, unique)
    client.post("/habits/add", data={"custom_title": "Пить воду"})

    from sqlmodel import select

    from app.models import Habit

    habit = db_session.exec(select(Habit).where(Habit.title == "Пить воду")).first()

    resp = client.get("/api/v1/habits")
    assert resp.status_code == 200
    body = resp.json()
    assert any(h["id"] == habit.id for h in body["good"])

    log_resp = client.post(f"/api/v1/habits/{habit.id}/log", json={"status": "done"})
    assert log_resp.status_code == 200
    assert log_resp.json()["today_status"] == "done"
    assert log_resp.json()["streak"] >= 1


def test_api_habits_log_rejects_other_users_habit(client, unique, db_session):
    _register(client, unique)
    client.post("/habits/add", data={"custom_title": "Чужая привычка"})

    from sqlmodel import select

    from app.models import Habit

    habit = db_session.exec(select(Habit).where(Habit.title == "Чужая привычка")).first()

    from fastapi.testclient import TestClient

    from app.main import app as fastapi_app

    other_client = TestClient(fastapi_app)
    _register(other_client, f"{unique}-2")
    resp = other_client.post(f"/api/v1/habits/{habit.id}/log", json={"status": "done"})
    assert resp.status_code == 404  # вошёл, но это не его привычка


def test_api_habits_log_rejects_bad_status(client, unique, db_session):
    _register(client, unique)
    client.post("/habits/add", data={"custom_title": "Статус"})

    from sqlmodel import select

    from app.models import Habit

    habit = db_session.exec(select(Habit).where(Habit.title == "Статус")).first()
    resp = client.post(f"/api/v1/habits/{habit.id}/log", json={"status": "later"})
    assert resp.status_code == 422


def test_api_bad_habit_slip(client, unique, db_session):
    _register(client, unique)
    client.post("/habits/bad/add", data={"catalog_id": "social_media_scroll", "baseline_per_day": "60"})

    from sqlmodel import select

    from app.models import BadHabit, User

    user = db_session.exec(select(User).where(User.login == f"av1-{unique}")).first()
    bad_habit = db_session.exec(
        select(BadHabit).where(BadHabit.catalog_id == "social_media_scroll", BadHabit.uid == user.id)
    ).first()

    resp = client.post(f"/api/v1/habits/bad/{bad_habit.id}/slip", json={"trigger_id": "boredom"})
    assert resp.status_code == 200
    assert resp.json()["clean_days"] == 0


def test_api_wheel_happy_path(client, unique):
    _register(client, unique)
    resp = client.get("/api/v1/profile/wheel")
    assert resp.status_code == 200
    spheres = resp.json()["spheres"]
    assert len(spheres) == 11
    body_sphere = next(s for s in spheres if s["id"] == "body")
    assert body_sphere["active"] is True
    assert body_sphere["level"] is not None
    assert body_sphere["live"] is True
    unselected = next(s for s in spheres if s["id"] == "mind")
    assert unselected["active"] is False
    assert unselected["level"] is None


def test_api_onboarding_state_completed_after_register(client, unique):
    _register(client, unique)
    resp = client.get("/api/v1/onboarding/state")
    assert resp.status_code == 200
    assert resp.json() == {"completed": True}


def _force_todays_day_plannable(client, db_session, unique):
    """pushups_50 не тренируется каждый день — чтобы тест done/minimal не
    зависел от того, на какой день недели попадёт прогон, принудительно
    переводим СЕГОДНЯШНИЙ день сезона в обычный плановый (а не "rest")."""
    client.get("/api/v1/today")  # ensure_days_built_for_today + sync_season_state

    from sqlmodel import select

    from app.models import Season, SeasonDay

    user = db_session.exec(select(User).where(User.login == f"av1-{unique}")).first()
    season = db_session.exec(select(Season).where(Season.uid == user.id)).first()
    day_number = (date.today() - season.start_date).days + 1
    day = db_session.exec(
        select(SeasonDay).where(SeasonDay.season_id == season.id, SeasonDay.day_number == day_number)
    ).first()
    day.status = "planned"
    day.kind = "action"
    db_session.add(day)
    db_session.commit()


def test_api_today_done_marks_day_done(client, unique, db_session):
    _register(client, unique, with_season=True, db_session=db_session)
    _force_todays_day_plannable(client, db_session, unique)
    resp = client.post("/api/v1/today/done")
    assert resp.status_code == 200
    assert resp.json()["ok"] is True
    today = client.get("/api/v1/today").json()
    assert today["season"]["day_status"] == "done"


def test_api_today_minimal_marks_day_minimal(client, unique, db_session):
    _register(client, unique, with_season=True, db_session=db_session)
    _force_todays_day_plannable(client, db_session, unique)
    resp = client.post("/api/v1/today/minimal")
    assert resp.status_code == 200
    assert resp.json()["ok"] is True
    today = client.get("/api/v1/today").json()
    assert today["season"]["day_status"] == "minimal"


def test_api_today_done_without_season_returns_ok_false(client, unique):
    _register(client, unique)
    resp = client.post("/api/v1/today/done")
    assert resp.status_code == 200
    assert resp.json()["ok"] is False


def test_api_today_done_requires_auth(client):
    assert client.post("/api/v1/today/done").status_code == 401


def test_api_today_rescue_marks_a_missed_day_rescued(client, unique, db_session):
    _register(client, unique, with_season=True, db_session=db_session)
    client.get("/api/v1/today")  # ensure_days_built_for_today + sync_season_state (marque день 1 "missed")

    from sqlmodel import select

    from app.models import Season, SeasonDay

    user = db_session.exec(select(User).where(User.login == f"av1-{unique}")).first()
    season = db_session.exec(select(Season).where(Season.uid == user.id)).first()
    missed = db_session.exec(
        select(SeasonDay).where(SeasonDay.season_id == season.id, SeasonDay.status == "missed")
    ).first()
    assert missed is not None  # день 1 (вчера) должен быть просрочен

    resp = client.post("/api/v1/today/rescue")
    assert resp.status_code == 200
    assert resp.json()["ok"] is True
    db_session.refresh(missed)
    assert missed.status == "rescued"


def test_api_onboarding_state_false_without_profile(client, unique, db_session):
    user = User(
        login=f"noprofile-{unique}",
        email=f"noprofile-{unique}@example.com",
        password_hash=hash_password("s3cret-pass"),
        name="Без анкеты",
        birth_year=THIS_YEAR - 25,
    )
    db_session.add(user)
    db_session.commit()

    client.post("/login", data={"login": user.login, "password": "s3cret-pass"})
    resp = client.get("/api/v1/onboarding/state")
    assert resp.status_code == 200
    assert resp.json() == {"completed": False}

    today_resp = client.get("/api/v1/today")
    assert today_resp.status_code == 200
    assert today_resp.json() == {"onboarding_required": True}


# ---------------------------------------------------------------------------
# Сфера (Этап 5)
# ---------------------------------------------------------------------------


def test_api_sphere_requires_auth(client):
    assert client.get("/api/v1/sphere/body").status_code == 401


def test_api_sphere_rejects_invalid_id(client, unique):
    _register(client, unique)
    resp = client.get("/api/v1/sphere/not-a-real-sphere")
    assert resp.status_code == 404


def test_api_sphere_live_with_active_season(client, unique, db_session):
    _register(client, unique, with_season=True, db_session=db_session)
    resp = client.get("/api/v1/sphere/body")
    assert resp.status_code == 200
    body = resp.json()
    assert body["live"] is True
    assert body["has_active_season"] is True
    assert body["roadmap"] is not None
    assert body["guide"] is not None
    assert body["page"]["id"] == "body"  # YAML-страница сферы (INTEGRATE.md) добавлена поверх роудмапа сезона


def test_api_sphere_live_without_roadmap_season_but_has_page_content(client, unique):
    """После INTEGRATE.md все 11 сфер "живые" (есть content/sphere_pages/
    *.yaml) — заглушка "скоро" убрана. Роудмап по активному сезону
    (`_ROADMAP_SPHERES`) остаётся только у body/mind/energy, поэтому для
    career этих полей по-прежнему нет, но страница сферы (page) есть."""
    _register(client, unique)
    resp = client.get("/api/v1/sphere/career")
    assert resp.status_code == 200
    body = resp.json()
    assert body["live"] is True
    assert body["has_active_season"] is False
    assert body["roadmap"] is None
    assert body["page"]["id"] == "career"
    assert body["page"]["outlook"]["kind"] == "observable"
    assert len(body["page"]["stages"]) == 4
    assert len(body["page"]["sources"]) >= 1


# ---------------------------------------------------------------------------
# Метод дня (Этап 5)
# ---------------------------------------------------------------------------


def test_api_set_language_requires_auth(client):
    assert client.post("/api/v1/profile/language", json={"language": "uz"}).status_code == 401


def test_api_set_language_updates_user_and_reflects_in_translated_content(client, unique, db_session):
    _register(client, unique)
    resp = client.post("/api/v1/profile/language", json={"language": "uz"})
    assert resp.status_code == 200
    assert resp.json()["ok"] is True

    from sqlmodel import select

    from app.models import User

    user = db_session.exec(select(User).where(User.login == f"av1-{unique}")).first()
    assert user.language == "uz"

    wheel = client.get("/api/v1/profile/wheel").json()
    body_sphere = next(s for s in wheel["spheres"] if s["id"] == "body")
    assert body_sphere["name"] != ""  # переведённое имя сферы на uz, не упало


def test_api_method_current_requires_auth(client):
    assert client.get("/api/v1/method/current").status_code == 401


def test_api_method_current_none_without_skipped_habit(client, unique):
    _register(client, unique)
    client.post("/habits/add", data={"custom_title": "Новая привычка"})
    resp = client.get("/api/v1/method/current")
    assert resp.status_code == 200
    assert resp.json() == {"available": False}


def test_api_method_current_dont_skip_twice_after_a_miss(client, unique, db_session):
    _register(client, unique)
    client.post("/habits/add", data={"custom_title": "Растяжка"})

    from sqlmodel import select

    from app.models import Habit

    habit = db_session.exec(select(Habit).where(Habit.title == "Растяжка")).first()
    habit.created_at = habit.created_at - timedelta(days=3)
    db_session.add(habit)
    db_session.commit()

    resp = client.get("/api/v1/method/current")
    assert resp.status_code == 200
    body = resp.json()
    assert body["available"] is True
    assert body["method_id"] == "dont_skip_twice"
    assert body["habit_id"] == habit.id
    assert body["minimal_version"]


def test_api_method_current_none_once_logged_today(client, unique, db_session):
    _register(client, unique)
    client.post("/habits/add", data={"custom_title": "Растяжка"})

    from sqlmodel import select

    from app.models import Habit

    habit = db_session.exec(select(Habit).where(Habit.title == "Растяжка")).first()
    habit.created_at = habit.created_at - timedelta(days=3)
    db_session.add(habit)
    db_session.commit()

    client.post(f"/api/v1/habits/{habit.id}/log", json={"status": "done"})
    resp = client.get("/api/v1/method/current")
    assert resp.json() == {"available": False}
