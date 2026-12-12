"""/api/v1/goals*, /goal/*, /measure*, /focus*, /cards*, /team*, /me,
/methods, /help (Этап 5 BUILD.md) — та же логика, что у Jinja2-роутов."""

from datetime import date

from tests.test_api_v1 import _register

THIS_YEAR = date.today().year


def _register_with_goal(client, unique, template_id="pushups_50", baseline=5):
    client.post("/onboarding/spheres", data={"sphere_ids": ["body"]})
    client.post("/onboarding/sphere-level", data={"option_index": "1"})
    client.post("/onboarding/goal", data={"template_id": template_id})
    client.post("/onboarding/baseline", data={"value": str(baseline)})
    client.post("/onboarding/schedule", data={"length_days": "30"})
    client.post("/onboarding/mode", data={"wake_time": "07:00", "sleep_time": "23:00"})
    client.post("/onboarding/commitments", data={"action": "next"})
    client.post("/onboarding/daily-minutes", data={"daily_minutes": "30"})
    client.post("/onboarding/chronotype", data={"chronotype": "varies"})
    client.post("/onboarding/constraints", data={})
    client.post("/onboarding/woop", data={})
    client.post(
        "/register",
        data={
            "name": "С целью", "birth_year": str(THIS_YEAR - 25), "age_confirm": "1",
            "email": f"g-{unique}@example.com", "login": f"g-{unique}",
            "password": "s3cret-pass", "password_confirm": "s3cret-pass", "timezone": "UTC",
        },
    )


def test_goals_hub_and_sphere(client, unique):
    _register(client, unique)
    hub = client.get("/api/v1/goals")
    assert hub.status_code == 200
    assert len(hub.json()["tiles"]) == 11

    sphere = client.get("/api/v1/goals/body")
    assert sphere.status_code == 200
    assert "catalog" in sphere.json()


def test_goal_detail_measure_focus_reveal(client, unique):
    _register_with_goal(client, unique)
    seasons = client.get("/api/v1/goals/body").json()["active_cards"]
    season_id = seasons[0]["id"]

    detail = client.get(f"/api/v1/goal/{season_id}")
    assert detail.status_code == 200
    assert detail.json()["finished"] is False

    measure_form = client.get("/api/v1/measure")
    assert measure_form.json()["has_season"] is True

    measure_post = client.post("/api/v1/measure", json={"value": 6})
    assert measure_post.status_code == 200
    assert "suggested_phase" in measure_post.json()

    focus = client.get("/api/v1/focus")
    assert focus.status_code == 200

    reveal = client.get(f"/api/v1/season/{season_id}/reveal")
    assert reveal.status_code == 200
    assert reveal.json()["finished"] is False


def test_cards_hub(client, unique):
    _register(client, unique)
    hub = client.get("/api/v1/cards")
    assert hub.status_code == 200
    assert len(hub.json()["decks"]) > 0


def test_team_without_season(client, unique):
    _register(client, unique)
    team = client.get("/api/v1/team")
    assert team.status_code == 200
    assert team.json()["has_season"] is False


def test_me_methods_help(client, unique):
    _register(client, unique)
    me = client.get("/api/v1/me")
    assert me.status_code == 200
    assert me.json()["commitments_count"] == 0

    methods = client.get("/api/v1/methods")
    assert methods.status_code == 200
    assert len(methods.json()["methods"]) > 0
    assert len(methods.json()["sources"]) > 0

    help_resp = client.get("/api/v1/help")
    assert help_resp.status_code == 200


def test_settings_update(client, unique):
    _register(client, unique)
    resp = client.post("/api/v1/profile/settings", json={"language": "uz", "timezone": "Asia/Tashkent"})
    assert resp.status_code == 200
    me = client.get("/api/v1/me")
    assert me.json()["language"] == "uz"
