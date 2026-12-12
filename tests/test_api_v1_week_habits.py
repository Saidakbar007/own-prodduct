"""/api/v1/week* и добавленные /api/v1/habits* (Этап 4 BUILD.md): те же
сервисы, что у Jinja2-роутов, JSON вместо шаблона."""

from datetime import date, timedelta

from tests.test_api_v1 import _register


def test_week_requires_auth(client):
    assert client.get("/api/v1/week").status_code == 401


def test_week_happy_path(client, unique):
    _register(client, unique)

    week = client.get("/api/v1/week")
    assert week.status_code == 200
    assert len(week.json()["days"]) == 7

    add_commit = client.post(
        "/api/v1/week/commitments",
        json={"title": "Пара", "category": "study", "weekdays": [1, 2, 3], "start_time": "09:00", "end_time": "10:30"},
    )
    assert add_commit.status_code == 200

    tomorrow = (date.today() + timedelta(days=1)).isoformat()
    do_task = client.post(
        "/api/v1/week/tasks",
        json={"title": "Срочно и важно", "task_date": tomorrow, "urgent": True, "important": True},
    )
    assert do_task.status_code == 200
    assert do_task.json()["priority"] == "do"

    drop_task = client.post(
        "/api/v1/week/tasks",
        json={"title": "Ни то ни другое", "task_date": tomorrow, "urgent": False, "important": False},
    )
    assert drop_task.json()["priority"] == "drop"


def test_habits_catalog_add_and_deactivate(client, unique):
    _register(client, unique)

    catalog = client.get("/api/v1/habits/catalog")
    assert catalog.status_code == 200
    some_sphere = next(sid for sid, items in catalog.json()["by_sphere"].items() if items)
    item = catalog.json()["by_sphere"][some_sphere][0]

    added = client.post("/api/v1/habits", json={"catalog_id": item["id"], "days": [1, 2, 3, 4, 5, 6, 7]})
    assert added.status_code == 200
    habit_id = added.json()["id"]

    listed = client.get("/api/v1/habits")
    assert any(h["id"] == habit_id for h in listed.json()["good"])

    deact = client.post(f"/api/v1/habits/{habit_id}/deactivate")
    assert deact.status_code == 200
    listed_after = client.get("/api/v1/habits")
    assert all(h["id"] != habit_id for h in listed_after.json()["good"])


def test_bad_habits_catalog_and_add(client, unique):
    _register(client, unique)

    catalog = client.get("/api/v1/habits/bad/catalog")
    item = catalog.json()["catalog"][0]

    added = client.post("/api/v1/habits/bad", json={"catalog_id": item["id"], "baseline_per_day": 3})
    assert added.status_code == 200
    bad_id = added.json()["id"]

    listed = client.get("/api/v1/habits")
    assert any(h["id"] == bad_id for h in listed.json()["bad"])
