"""Киберпанк по умолчанию — скриншоты: все основные экраны на новой теме
по умолчанию (localStorage пуст -> initial() выбирает cyberpunk), плюс
сравнение ядра Вселенной (янтарь #FFB648 vs жёлтый --accent-3 #F5D300).

Запуск:
    DATABASE_URL=sqlite:///./cyberpunk_screens.db .venv/Scripts/python.exe scripts/cyberpunk_default_screenshots.py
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
os.environ.setdefault("DATABASE_URL", "sqlite:///./cyberpunk_screens.db")

import uvicorn  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "docs" / "design" / "design_review" / "cyberpunk-default"
OUT_DIR.mkdir(parents=True, exist_ok=True)

DEMO_LOGIN = "demo"
DEMO_PASSWORD = "DemoSezony2026"
VIEWPORT = {"width": 390, "height": 844}

ROUTES = {
    "today": "/app/today",
    "week": "/app/week",
    "goals": "/app/goals",
    "habits": "/app/habits",
    "me": "/app/me",
    "settings": "/app/settings",
    "sphere-career": "/app/sphere/career",
    "sphere-body": "/app/sphere/body",
    "team": "/app/team",
    "help": "/app/help",
    "methods": "/app/methods",
    "addhab": "/app/habits/add",
}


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


def main():
    server, thread, base_url = _start_server()
    console_errors: dict[str, list[str]] = {}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=False)
            context = browser.new_context(viewport=VIEWPORT, locale="ru-RU")
            resp = context.request.post(f"{base_url}/login", form={"login": DEMO_LOGIN, "password": DEMO_PASSWORD})
            assert resp.ok, f"login failed: {resp.status}"

            page = context.new_page()
            page.on("console", lambda m: console_errors.setdefault(page.url, []).append(m.text) if m.type == "error" else None)

            # localStorage пуст в новом контексте -> initial() выбирает cyberpunk по умолчанию
            for name, route in ROUTES.items():
                page.goto(base_url + route, wait_until="networkidle")
                page.wait_for_timeout(500)
                page.screenshot(path=str(OUT_DIR / f"{name}.png"), full_page=True)
                print("ok", name)

            # Вселенная: default (без localStorage -> точно cyberpunk)
            page.goto(base_url + "/app/universe", wait_until="networkidle")
            page.wait_for_timeout(1500)
            theme = page.evaluate("() => document.documentElement.getAttribute('data-theme')")
            print("universe theme attr:", theme)
            page.screenshot(path=str(OUT_DIR / "universe-cyberpunk-default.png"))

            # Сравнение ядра: текущее значение --core-color (амбер) уже снято выше.
            # Временно подменяем на жёлтый --accent-3 (#F5D300) и переоткрываем экран
            # (Core.tsx читает переменную один раз при маунте через useMemo/readThemeColors).
            page.evaluate("() => document.documentElement.style.setProperty('--core-color', '#F5D300')")
            page.goto(base_url + "/app/today", wait_until="networkidle")
            page.goto(base_url + "/app/universe", wait_until="networkidle")
            page.wait_for_timeout(1500)
            page.screenshot(path=str(OUT_DIR / "universe-core-yellow.png"))
            print("ok universe-core-yellow")

            page.close()
            context.close()
            browser.close()
    finally:
        server.should_exit = True
        thread.join(timeout=5)

    print("\n--- console errors ---")
    print(json.dumps(console_errors, ensure_ascii=False, indent=2))
    (OUT_DIR / "_console_errors.json").write_text(json.dumps(console_errors, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
