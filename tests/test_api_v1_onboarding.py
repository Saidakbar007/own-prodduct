"""JSON-онбординг /api/v1/onboarding/* (Этап 4 BUILD.md): тот же черновик в
cookie-сессии, что у Jinja2-версии (app/routers/onboarding.py) — никакой
отдельной гостевой авторизации не вводилось, см. DECISIONS.md. Проверяем
полный путь кнопками (без цели и с целью) и защитные развилки health."""

from datetime import date

THIS_YEAR = date.today().year


def _walk_no_goal(client, unique):
    client.get("/api/v1/onboarding/philosophy")
    client.post("/api/v1/onboarding/spheres", json={"sphere_ids": ["body"]})
    client.post("/api/v1/onboarding/sphere-level", json={"option_index": 1})
    client.post("/api/v1/onboarding/goal/skip")
    client.post("/api/v1/onboarding/mode", json={"wake_time": "07:00", "sleep_time": "23:00"})
    client.post("/api/v1/onboarding/commitments/done", json={"commute_minutes": 0})
    client.post("/api/v1/onboarding/daily-minutes", json={"daily_minutes": 30})
    client.post("/api/v1/onboarding/chronotype", json={"chronotype": "varies"})
    client.post("/api/v1/onboarding/constraints", json={"constraints": []})
    client.post("/api/v1/onboarding/woop/obstacle", json={"main_obstacle": "tired"})
    client.post("/api/v1/onboarding/woop", json={"plan": "minimal_2min"})
    return client.post(
        "/api/v1/onboarding/register",
        json={
            "name": "Онбординг JSON",
            "birth_year": THIS_YEAR - 25,
            "email": f"ob-{unique}@example.com",
            "login": f"ob-{unique}",
            "password": "s3cret-pass",
        },
    )


def test_onboarding_full_walk_without_goal_creates_user(client, unique):
    resp = _walk_no_goal(client, unique)
    assert resp.status_code == 200
    body = resp.json()
    assert body["user_id"] is not None
    assert body["season_id"] is None

    # Куку сессии (user_id) ставит /register — последующие /api/v1/* уже
    # аутентифицированы, initData не нужен.
    today = client.get("/api/v1/today")
    assert today.status_code == 200
    assert today.json()["onboarding_required"] is False


def test_onboarding_with_goal_creates_season(client, unique):
    client.post("/api/v1/onboarding/spheres", json={"sphere_ids": ["body"]})
    client.post("/api/v1/onboarding/sphere-level", json={"option_index": 1})
    client.post("/api/v1/onboarding/goal", json={"template_id": "pushups_50"})
    baseline = client.get("/api/v1/onboarding/baseline")
    assert baseline.status_code == 200
    client.post("/api/v1/onboarding/baseline", json={"value": 5})
    schedule = client.get("/api/v1/onboarding/schedule")
    length_days = schedule.json()["template"]["lengths"][0]
    client.post("/api/v1/onboarding/schedule", json={"length_days": length_days})
    client.post("/api/v1/onboarding/mode", json={})
    client.post("/api/v1/onboarding/commitments/done", json={})
    client.post("/api/v1/onboarding/daily-minutes", json={})
    client.post("/api/v1/onboarding/chronotype", json={})
    client.post("/api/v1/onboarding/constraints", json={})
    client.post("/api/v1/onboarding/woop", json={})

    trailer = client.get("/api/v1/onboarding/trailer")
    assert trailer.status_code == 200
    assert trailer.json()["has_goal"] is True

    resp = client.post(
        "/api/v1/onboarding/register",
        json={
            "name": "С целью",
            "birth_year": THIS_YEAR - 25,
            "email": f"obg-{unique}@example.com",
            "login": f"obg-{unique}",
            "password": "s3cret-pass",
        },
    )
    assert resp.status_code == 200
    assert resp.json()["season_id"] is not None


def test_onboarding_health_blocks_age_and_bmi(client, unique):
    client.post("/api/v1/onboarding/spheres", json={"sphere_ids": ["body"]})
    client.post("/api/v1/onboarding/sphere-level", json={"option_index": 1})
    client.post("/api/v1/onboarding/goal", json={"template_id": "fat_loss_safe"})

    too_young = client.post(
        "/api/v1/onboarding/health",
        json={"height_cm": 175, "weight_kg": 70, "birth_year": THIS_YEAR - 10},
    )
    assert too_young.status_code == 200
    assert too_young.json()["blocked"] == "age_limit"

    low_bmi = client.post(
        "/api/v1/onboarding/health",
        json={"height_cm": 190, "weight_kg": 45, "birth_year": THIS_YEAR - 25},
    )
    assert low_bmi.json()["blocked"] == "bmi"

    ok = client.post(
        "/api/v1/onboarding/health",
        json={"height_cm": 175, "weight_kg": 80, "birth_year": THIS_YEAR - 25},
    )
    assert ok.json()["blocked"] is None
    assert ok.json()["next"] == "schedule"


def test_onboarding_register_duplicate_login_conflicts(client, unique):
    _walk_no_goal(client, unique)
    client2_resp = client.post(
        "/api/v1/onboarding/register",
        json={
            "name": "Дубликат",
            "birth_year": THIS_YEAR - 25,
            "email": f"other-{unique}@example.com",
            "login": f"ob-{unique}",  # тот же login, что уже зарегистрирован выше
            "password": "s3cret-pass",
        },
    )
    assert client2_resp.status_code == 409
