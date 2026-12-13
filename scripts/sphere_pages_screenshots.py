"""INTEGRATE.md п.7 — скриншоты экрана "Сфера" для всех 11 сфер, 390x844,
реальный GPU, плюс одна сфера в трёх темах. Демо-аккаунт (scripts/seed_demo.py)
уже имеет уровни по всем 11 сферам (SphereState).

Запуск:
    DATABASE_URL=sqlite:///./sphere_pages_screens.db .venv/Scripts/python.exe scripts/sphere_pages_screenshots.py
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
os.environ.setdefault("DATABASE_URL", "sqlite:///./sphere_pages_screens.db")

import uvicorn  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "docs" / "design" / "design_review" / "spheres"
OUT_DIR.mkdir(parents=True, exist_ok=True)

DEMO_LOGIN = "demo"
DEMO_PASSWORD = "DemoSezony2026"
VIEWPORT = {"width": 390, "height": 844}

SPHERE_IDS = [
    "body", "mind", "character", "social", "career", "finance",
    "relationships", "knowledge", "values", "lifestyle", "energy",
]
THEMES = ["ice", "blue", "cyberpunk"]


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

            for sphere_id in SPHERE_IDS:
                page.goto(f"{base_url}/app/sphere/{sphere_id}", wait_until="networkidle")
                page.wait_for_timeout(500)
                page.screenshot(path=str(OUT_DIR / f"{sphere_id}-ice.png"), full_page=True)
                print("ok", sphere_id)

            # Одна сфера в трёх темах (тема хранится в localStorage, ставим и перезагружаем).
            theme_sphere = "career"
            for theme in THEMES:
                page.evaluate(f"() => localStorage.setItem('newlife.theme', '{theme}')")
                page.goto(f"{base_url}/app/sphere/{theme_sphere}", wait_until="networkidle")
                page.wait_for_timeout(500)
                page.screenshot(path=str(OUT_DIR / f"{theme_sphere}-{theme}.png"), full_page=True)
                print("ok theme", theme)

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
