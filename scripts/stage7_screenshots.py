"""Этап 7 (newlife-check): пары <id>-mock.png / <id>-app.png для экранов
нового фронтенда, 390x844, реальный GPU (не SwiftShader — проверяется и
печатается). Запускать из корня репозитория:

    DATABASE_URL=sqlite:///./stage7_screens.db .venv/Scripts/python.exe scripts/stage7_screenshots.py

Поднимает тот же app.main:app (как tests/e2e/conftest.py) на отдельной
SQLite-базе, сеет демо-данные (scripts/seed_demo.py — там уже есть
активный сезон, завершённый сезон+Reveal, привычки, вредная привычка,
обязательные дела, 11 сфер) и обходит экраны нового React-фронтенда.
Параллельно рендерит соответствующий кадр docs/mockups/figma.html через
его собственный window.__nl.present(id).
"""

import contextlib
import json
import os
import socket
import sys
import threading
import time
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault("DATABASE_URL", "sqlite:///./stage7_screens.db")

import uvicorn  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "docs" / "design" / "design_review" / "final"
OUT_DIR.mkdir(parents=True, exist_ok=True)
MOCKUP_PATH = ROOT / "docs" / "mockups" / "figma.html"

DEMO_LOGIN = "demo"
DEMO_PASSWORD = "DemoSezony2026"

VIEWPORT = {"width": 390, "height": 844}
# figma.html показывает кадр внутри трёхколоночной раскладки (панели по
# 260px слева/справа) и сам подгоняет масштаб под окно (fitPres()) — при
# viewport 950x904 масштаб k получается ровно 1 (390x844 без искажения),
# иначе кадр оказывается либо задавлен узким вьюпортом, либо отмасштабирован.
MOCK_VIEWPORT = {"width": 950, "height": 904}


def _free_port() -> int:
    with contextlib.closing(socket.socket(socket.AF_INET, socket.SOCK_STREAM)) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _start_server():
    from app.database import engine
    from app.migrations_runner import run_migrations
    from app.main import app
    from sqlmodel import Session, select
    from app.models import User

    run_migrations()
    with Session(engine) as db:
        if not db.exec(select(User).where(User.login == DEMO_LOGIN)).first():
            import scripts.seed_demo as seed_demo

            seed_demo.main()
        else:
            print("demo уже есть — не пересеиваю")

    port = _free_port()
    config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="warning")
    server = uvicorn.Server(config)
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()
    for _ in range(200):
        if server.started:
            break
        time.sleep(0.05)
    else:
        raise RuntimeError("Сервер не поднялся")
    return server, thread, f"http://127.0.0.1:{port}"


# id мокапа -> путь нового фронтенда (None = нет отдельного экрана, встроено
# в другой — отмечается честно в COMPARE.md, не выдумывается скриншот).
SCREEN_ROUTES = {
    "today": "/app/today",
    "checkin": None,  # встроено в карточку /app/today
    "focus": "/app/focus",
    "cards": "/app/cards",
    "method": "/app/method",
    "week": "/app/week",
    "quad": None,  # форма "+Задача" внутри /app/week
    "weeksum": "/app/weeksum",
    "recovery": None,  # карточка внутри /app/today (DECISIONS.md)
    "goals": "/app/goals",
    "goal": None,  # подставляется season_id ниже
    "measure": "/app/measure",
    "reveal": None,  # подставляется season_id ниже
    "habits": "/app/habits",
    "bad": "/app/habits",  # объединено в один скролл, не отдельная вкладка (DECISIONS.md)
    "replace": "/app/habits/bad/add",
    "addhab": "/app/habits/add",
    "me": "/app/me",
    "wheel": "/app/universe",
    "sphere": "/app/sphere/body",
    "team": "/app/team",
    "settings": "/app/settings",
    "methods": "/app/methods",
    "help": "/app/help",
}


def main():
    server, thread, base_url = _start_server()
    try:
        from sqlmodel import Session, select

        from app.database import engine
        from app.models import Season, User

        with Session(engine) as db:
            demo = db.exec(select(User).where(User.login == DEMO_LOGIN)).first()
            seasons = db.exec(select(Season).where(Season.uid == demo.id)).all()
            active = next(s for s in seasons if s.status == "active" and s.length_days == 90)  # muscle_gain, body
            finished = next(s for s in seasons if s.status == "finished")
        SCREEN_ROUTES["goal"] = f"/app/goal/{active.id}"
        SCREEN_ROUTES["reveal"] = f"/app/season/{finished.id}/reveal"

        console_errors: dict[str, list[str]] = {}
        renderer_info = {}

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=False)
            context = browser.new_context(viewport=VIEWPORT, locale="ru-RU")

            # --- логин в сессию demo через старый /login (та же cookie-сессия
            # что у api_v1 и у Jinja2 — не нужен отдельный экран логина в
            # новом фронтенде, см. ARCHITECTURE.md §5) ---
            resp = context.request.post(f"{base_url}/login", form={"login": DEMO_LOGIN, "password": DEMO_PASSWORD})
            assert resp.ok, f"login failed: {resp.status}"

            page = context.new_page()

            def on_console(msg):
                if msg.type == "error":
                    console_errors.setdefault(page.url, []).append(msg.text)

            page.on("console", on_console)

            for screen_id, route in SCREEN_ROUTES.items():
                if route is None:
                    continue
                page.goto(base_url + route, wait_until="networkidle")
                page.wait_for_timeout(600)
                if screen_id == "wheel":
                    # дать камере/шейдерам Вселенной кадр на прогрев + проверить рендерер
                    page.wait_for_timeout(900)
                    try:
                        renderer_info["wheel"] = page.evaluate(
                            """() => {
                            const c = document.querySelector('canvas');
                            if (!c) return 'no-canvas';
                            const gl = c.getContext('webgl2') || c.getContext('webgl');
                            if (!gl) return 'no-webgl';
                            const dbg = gl.getExtension('WEBGL_debug_renderer_info');
                            return dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
                        }"""
                        )
                    except Exception as e:  # noqa: BLE001
                        renderer_info["wheel"] = f"error: {e}"
                out_path = OUT_DIR / f"{screen_id}-app.png"
                page.screenshot(path=str(out_path))
                print("app:", screen_id, "->", out_path.name)

            page.close()

            # --- мокап: тот же window.__nl.present(id) для каждого живого id ---
            # Отдельный контекст с широким вьюпортом — у presentation-режима
            # figma.html трёхколоночная раскладка (260px панели по бокам),
            # на узком 390px вьюпорте центральный кадр оказывается задавлен.
            mock_context = browser.new_context(viewport=MOCK_VIEWPORT, locale="ru-RU")
            mock_page = mock_context.new_page()
            mock_page.goto(MOCKUP_PATH.as_uri(), wait_until="load")
            mock_page.wait_for_timeout(500)
            for screen_id in SCREEN_ROUTES:
                mock_page.evaluate(f"window.__nl.present({json.dumps(screen_id)})")
                mock_page.wait_for_timeout(500)
                frame = mock_page.query_selector("#presW > *")
                out_path = OUT_DIR / f"{screen_id}-mock.png"
                if frame:
                    frame.screenshot(path=str(out_path))
                else:
                    mock_page.screenshot(path=str(out_path))
                print("mock:", screen_id, "->", out_path.name)
            mock_page.close()
            mock_context.close()

            context.close()
            browser.close()

        print("\n--- renderer info ---")
        print(json.dumps(renderer_info, ensure_ascii=False, indent=2))
        print("\n--- console errors ---")
        print(json.dumps(console_errors, ensure_ascii=False, indent=2))

        (OUT_DIR / "_renderer_info.json").write_text(json.dumps(renderer_info, ensure_ascii=False, indent=2), encoding="utf-8")
        (OUT_DIR / "_console_errors.json").write_text(json.dumps(console_errors, ensure_ascii=False, indent=2), encoding="utf-8")
    finally:
        server.should_exit = True
        thread.join(timeout=5)


if __name__ == "__main__":
    main()
