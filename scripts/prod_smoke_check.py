"""Проверка живого прод-деплоя (own-prodduct-fra.onrender.com) после слияния
newfront-2 в master — ТОЛЬКО чтение, без единого изменения данных (не кликает
"Сделал"/чек-ин/добавление и т.п.). Логинится как demo (seed_demo.py),
если не получится — просто пропускает экраны, требующие входа, и честно
об этом пишет.
"""

import json

from playwright.sync_api import sync_playwright

BASE = "https://own-prodduct-fra.onrender.com"
VIEWPORT = {"width": 390, "height": 844}


def main():
    console_errors: dict[str, list[str]] = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        context = browser.new_context(viewport=VIEWPORT, locale="ru-RU")
        page = context.new_page()
        page.on("console", lambda m: console_errors.setdefault(page.url, []).append(m.text) if m.type == "error" else None)

        print("1) главная '/' ...")
        resp = page.goto(BASE + "/", wait_until="networkidle")
        print("   status:", resp.status if resp else None)

        print("2) /app/ ...")
        resp = page.goto(BASE + "/app/", wait_until="networkidle")
        print("   status:", resp.status if resp else None, "| has #root:", bool(page.query_selector("#root")))

        print("3) /api/v1/today без сессии (ждём 401 — API отвечает)...")
        api_resp = context.request.get(BASE + "/api/v1/today")
        print("   status:", api_resp.status)

        print("4) логин demo (read-only, без кликов по формам)...")
        login_resp = context.request.post(BASE + "/login", form={"login": "demo", "password": "DemoSezony2026"})
        logged_in = login_resp.ok
        print("   login ok:", logged_in, "status:", login_resp.status)

        if logged_in:
            print("5) /app/today (данные из Neon)...")
            page.goto(BASE + "/app/today", wait_until="networkidle")
            page.wait_for_timeout(600)
            body_text = page.inner_text("body")
            print("   содержит 'Сегодня':", "Сегодня" in body_text)
            print("   фрагмент:", body_text[:120].replace("\n", " | "))

            print("6) /app/universe (Вселенная, реальный GPU)...")
            page.goto(BASE + "/app/universe", wait_until="networkidle")
            page.wait_for_timeout(1800)
            renderer = page.evaluate(
                """() => {
                const c = document.querySelector('canvas');
                if (!c) return 'no-canvas';
                const gl = c.getContext('webgl2') || c.getContext('webgl');
                if (!gl) return 'no-webgl';
                const dbg = gl.getExtension('WEBGL_debug_renderer_info');
                return dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
            }"""
            )
            print("   renderer:", renderer)
            page.screenshot(path="docs/design/design_review/prod-check-universe.png")

            print("7) переключение темы (Настройки)...")
            page.goto(BASE + "/app/settings", wait_until="networkidle")
            page.wait_for_timeout(500)
            before = page.evaluate("() => document.documentElement.getAttribute('data-theme')")
            ice_btn = page.query_selector("button:text-is('Лёд')")
            if ice_btn:
                ice_btn.click()
                page.wait_for_timeout(300)
            after = page.evaluate("() => document.documentElement.getAttribute('data-theme')")
            print("   тема до:", before, "-> после клика на 'Лёд':", after)
            page.screenshot(path="docs/design/design_review/prod-check-settings-ice.png")
        else:
            print("   demo-пароль не подошёл — пропускаю шаги 5-7 (не подбираю пароль дальше).")

        page.close()
        context.close()
        browser.close()

    print("\n--- console errors ---")
    print(json.dumps(console_errors, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
