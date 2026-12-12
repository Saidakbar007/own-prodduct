# CLEANUP.md — уборка перед полным перезапуском фронтенда (BUILD.md, Этап 0)

Старый `CLEANUP.md` (аудит корня перед веткой `newfront`, 2026-12-05) был
аудитом другого масштаба — под предыдущий промт. Этот файл написан заново
под текущий `BUILD.md`: только то, что относится к отклонённой попытке
3D-фронтенда и её уборке. Ветка: `newfront-2`, создана от `master`
(`5414022`). Отклонённая попытка сохранена целиком: ветка `newfront` +
тег `before-rebuild` на `848a3d1`.

Почему от `master`, а не от `newfront`/`v2`: при создании `newfront` заново
от `v2` в репозиторий попала не только 3D-сцена, но и целый слой материалов
предыдущего промта (`PROMPT.md`, `docs/mockups/*`, скиллы
`newlife-app`/`studio-front`/`design-system`, старый `CLEANUP.md`) — решено
не перебирать это файл за файлом на риск пропустить силуэт/CanvasRoot в
закоулке, а стартовать с заведомо чистого `master` и перенести обратно
только явно нужное.

## Перенесено обратно с ветки `newfront` (точечно, не всё)

| Путь | Зачем | Проверено |
|---|---|---|
| `app/routers/api_v1/**`, `tests/test_api_v1.py`, 2 строки в `app/main.py` (импорт + `include_router`, без монтирования `/app`) | JSON-слой `/api/v1` поверх существующих сервисов — это бэкенд (`app/`, `tests/`), не фронтенд; BUILD.md явно велит «оставь, если рабочий и покрыт тестами» | `pytest tests/test_api_v1.py` — 17/17 зелёных на `newfront-2` |
| `docs/mockups/figma.html`, `docs/mockups/blender.html` | Источник правды №4 по `newlife-product` — на `master` этой папки не было вовсе (только пустая директория), без макетов `newlife-ui`/`newlife-universe` не по чему сверяться | файлы на месте, содержимое то же, что было на `newfront` |
| `.claude/skills/studio-front/**` | Явно назван в BUILD.md («Затем studio-front и ui-ux-pro-max по мере надобности») — на `master` его не было, `newlife-universe/references/craft.md` на него прямо ссылается | содержимое скопировано целиком (`SKILL.md` + `references/` + `scripts/`) |

Монтирование `/app` под собранный Vite-бандл и правку `render.yaml`
(`buildCommand: cd frontend && npm ci && npm run build && ...`) **не
переносил** — это инфраструктура раздачи именно старого `frontend/`,
которого больше нет; вернётся на Этапе 2 вместе с новым `frontend/`.

## Удалено (BUILD.md п.3 — безвозвратно из дерева `newfront-2`, не из истории)

| Путь | Почему удалить, а не в архив |
|---|---|
| `frontend/` (рабочая копия, untracked: `node_modules/`, `dist/`) | Пережил `git checkout` как untracked-мусор отклонённой попытки; весь исходный код этой папки и так цел на ветке `newfront`/теге `before-rebuild` |
| `docs/design/design_review/**` (127 файлов: `1.0/doit`, `final`, `ux`, `v8`, корневые `design-*`/`screens-*`/`story-*.png`) | Прямое указание BUILD.md п.3. Это скриншоты старого Jinja2-UI; ни один e2e-тест их не сравнивает (`page.screenshot()` без ассертов) — удаление не ломает `pytest`. Полная история остаётся на `master` и во всех тегах |
| `newfront_local.db` (untracked, 434 КБ) | Локальная SQLite-БД отклонённой попытки; добавлен паттерн `*_local.db` в `.gitignore`, чтобы такой файл больше не провисал untracked |

## Оставлено как есть (BUILD.md п.4 — не трогать)

`app/` (включая старый Jinja2-интерфейс и шаблоны), `migrations/`,
`tests/` (все тесты бэкенда, включая `tests/e2e/*.py` — удалены только
скриншоты-артефакты, не сами тесты), `assets/`, `content/`, база знаний по
сферам (`docs/knowledge/`), `docs/product/`, `docs/content/`,
`docs/specs/`, `docs/decisions/`, остальной `docs/` кроме
`design/design_review`, конфиги и деплой (`requirements.txt`,
`runtime.txt`, `alembic.ini`, `render.yaml` — без правки сборки фронтенда,
см. выше), `.env*`, `.git/`, `.claude/` (кроме точечных добавлений выше),
локальные базы (`app.db`, `app.db.bak-*`).

## Известные факты окружения (зафиксировать, не чинить сейчас)

- **1 предсуществующий, несвязанный с этой работой провал теста:**
  `tests/test_sphere_photos.py::test_all_eleven_sphere_photos_exist_and_served`
  — ожидает `content-type: image/webp`, получает `application/octet-stream`.
  Причина: реестр MIME-типов Windows для Python 3.12 (`venv/`, пин в
  `runtime.txt` — `python-3.12.7`) не знает `.webp`; под Python 3.14
  (`.venv/`) тот же тест проходит. Воспроизводимо и до, и после уборки —
  530 passed / 1 failed (без `tests/e2e`) что на `newfront`
  (`before-rebuild`), что на `newfront-2` после переноса `api_v1`. Чинить
  вне объёма BUILD.md — не фронтенд.
- **Для `venv`/`.venv`:** пользоваться `venv/` (Python 3.12.x) — он
  соответствует `runtime.txt`/продакшену; `.venv/` (3.14.0) не трогать, но
  и не считать эталоном для прогонов.
- **Полный `pytest` без фильтра перезапишет `tests/e2e/*` скриншоты**,
  если/когда там появятся новые (тесты вызывают `page.screenshot()`
  безусловно). В рамках одного шага Этапов 2+ гонять
  `pytest tests --ignore=tests/e2e`; полный прогон с `tests/e2e` — только
  в конце этапа/фазы, как и требует `CLAUDE.md`.
