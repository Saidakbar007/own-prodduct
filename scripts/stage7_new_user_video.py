"""Этап 7 (newlife-check): видео сценария нового пользователя целиком —
гость -> онбординг (полный путь с целью, не "пропустить") -> регистрация
-> /today (чек-ин + отметка привычки) -> Вселенная сфер с перелётом камеры
по тапу на планету. Один непрерывный .webm, не 4 отдельных ролика — та же
сессия, тот же человек, как в реальности.

Запуск:
    DATABASE_URL=sqlite:///./stage7_newuser.db .venv/Scripts/python.exe scripts/stage7_new_user_video.py
"""

import contextlib
import os
import socket
import sys
import threading
import time
import uuid
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault("DATABASE_URL", "sqlite:///./stage7_newuser.db")

import uvicorn  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
VIDEO_DIR = ROOT / "docs" / "design" / "design_review" / "final" / "_video_tmp"
VIDEO_DIR.mkdir(parents=True, exist_ok=True)
FINAL_VIDEO = ROOT / "docs" / "design" / "design_review" / "final" / "newuser-flow.webm"


def _free_port() -> int:
    with contextlib.closing(socket.socket(socket.AF_INET, socket.SOCK_STREAM)) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _start_server():
    from app.migrations_runner import run_migrations
    from app.main import app

    run_migrations()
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


def click_first(page, selector):
    el = page.query_selector(selector)
    if el:
        el.click()
        return True
    return False


def drive_onboarding(page):
    """Генерик-водитель визарда: на каждом шаге нажимает первую доступную
    опцию/кнопку. Доходит до /today целиком — цель НЕ пропускается (кликает
    первую карточку цели, чтобы пройти через health/baseline/schedule),
    так ролик показывает больше реального продукта. Выход — по РЕАЛЬНОМУ
    содержимому экрана (class .today-screen), не по URL: React Router
    меняет адрес клиентским <Navigate> не мгновенно, а "/app/today" и так
    уже стоит в адресной строке сразу после goto(), substring-проверка
    URL была бы true до того, как онбординг вообще начался."""
    unique = uuid.uuid4().hex[:8]
    for _ in range(50):
        page.wait_for_timeout(350)
        if page.query_selector(".today-screen"):
            return
        # Между шагами компонент на миг рендерит null, пока ждёт ответ API
        # следующего шага (useEffect+fetch) — ждём ещё немного, а не считаем
        # это "некликабельным" состоянием.
        for _ in range(6):
            if page.query_selector(".ob__option, .ob__chip, .ob__primary, #ob-reg-name"):
                break
            page.wait_for_timeout(300)

        # Регистрация — единственный шаг с текстовыми полями, не кнопками.
        name_input = page.query_selector("#ob-reg-name")
        if name_input:
            name_input.fill("Нила Тестова")
            page.query_selector("#ob-reg-email").fill(f"e2e-{unique}@example.com")
            page.query_selector("#ob-reg-login").fill(f"e2e-{unique}")
            page.query_selector("#ob-reg-password").fill("s3cret-pass")
            page.wait_for_timeout(200)
            btn = page.query_selector(".ob__primary:not([disabled])")
            if btn:
                btn.click()
                page.wait_for_timeout(600)
            continue

        if click_first(page, ".ob__option"):
            continue
        if click_first(page, ".ob__chip:not(.ob__chip--on)") or click_first(page, ".ob__chip"):
            btn = page.query_selector(".ob__primary:not([disabled])") or page.query_selector(".ob__secondary:not([disabled])")
            if btn:
                btn.click()
            continue
        if click_first(page, ".ob__primary:not([disabled])"):
            continue
        if click_first(page, ".ob__secondary:not([disabled])"):
            continue
        break  # ничего кликабельного не нашлось — выходим, не зацикливаемся


def main():
    server, thread, base_url = _start_server()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=False)
            context = browser.new_context(
                viewport={"width": 390, "height": 844},
                locale="ru-RU",
                record_video_dir=str(VIDEO_DIR),
                record_video_size={"width": 390, "height": 844},
            )
            page = context.new_page()

            page.goto(base_url + "/app/today", wait_until="networkidle")
            page.wait_for_selector(".ob, .today-screen", timeout=10000)
            drive_onboarding(page)
            page.wait_for_timeout(800)
            assert page.query_selector(".today-screen"), f"онбординг не дошёл до /today, застрял на {page.url}"

            # чек-ин — кнопка найдена по тексту, не по первому .today-screen__btn
            # (на карточке сезона тоже есть .today-screen__btn: "Записать
            # замер"/"Сделал", первая по DOM-порядку — не обязательно чек-ин).
            scale_items = page.query_selector_all(".today-screen__scale-item")
            for i in (1, 6, 11):  # по одному значению на каждую из трёх шкал
                if i < len(scale_items):
                    scale_items[i].click()
                    page.wait_for_timeout(150)
            checkin_btn = page.query_selector("button:has-text('чек-ин'), button:has-text('check-in')")
            if checkin_btn:
                checkin_btn.click()
            page.wait_for_timeout(500)
            if not page.query_selector(".today-screen"):
                page.goto(base_url + "/app/today", wait_until="networkidle")
                page.wait_for_timeout(500)

            # нужна хотя бы одна привычка, чтобы её отметить — если нет,
            # быстро добавляем одну через /habits/add и возвращаемся.
            # ".today-screen__chip" не годится для проверки: тем же классом
            # помечены и варианты ответа "Вопрос дня" — селектор по точному
            # тексту кнопки, иначе проверка ложно считает привычку найденной.
            if not page.query_selector("button:text-is('Сделал')"):
                page.goto(base_url + "/app/habits/add", wait_until="networkidle")
                try:
                    page.wait_for_selector(".addhab-screen__item", timeout=5000)
                except Exception:  # noqa: BLE001
                    pass
                item = page.query_selector(".addhab-screen__item")
                if item:
                    item.click()
                    page.wait_for_timeout(700)
                page.goto(base_url + "/app/today", wait_until="networkidle")
                page.wait_for_timeout(700)

            done_chip = page.query_selector("button:text-is('Сделал')")
            if done_chip:
                done_chip.click()
                page.wait_for_timeout(600)

            # Вселенная сфер — перелёт камеры по тапу на планету
            page.goto(base_url + "/app/universe", wait_until="networkidle")
            page.wait_for_timeout(1500)  # прогрев сцены/шейдеров
            canvas = page.query_selector("canvas")
            if canvas:
                box = canvas.bounding_box()
                if box:
                    # тап чуть в стороне от центра — там обычно ближняя планета
                    page.mouse.click(box["x"] + box["width"] * 0.68, box["y"] + box["height"] * 0.42)
                    page.wait_for_timeout(1400)  # перелёт 0.7-0.9с + выезд экрана сферы

            page.wait_for_timeout(600)
            page.close()
            context.close()  # сохраняет .webm на диск
            browser.close()
    finally:
        server.should_exit = True
        thread.join(timeout=5)

    produced = sorted(VIDEO_DIR.glob("*.webm"), key=lambda p: p.stat().st_mtime)
    assert produced, "Playwright не сохранил видео"
    produced[-1].replace(FINAL_VIDEO)
    for leftover in VIDEO_DIR.glob("*.webm"):
        leftover.unlink()
    print("Видео сохранено:", FINAL_VIDEO)


if __name__ == "__main__":
    main()
