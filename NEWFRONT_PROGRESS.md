# NEWFRONT_PROGRESS.md — полный перезапуск фронтенда (BUILD.md)

Если сессия прервалась — продолжай отсюда. Источник плана: `BUILD.md` в
корне репозитория. Ветка: `newfront-2` (от `master`, `5414022`).

## Этап 0. Уборка — готово

- Отклонённая попытка (ветка `newfront`, силуэт/CanvasRoot/3D-доска)
  сохранена: тег `before-rebuild` на `848a3d1`, сама ветка `newfront` не
  трогал.
- `newfront-2` создана от `master` (не от `newfront`/`v2`) — так старый
  3D-фронтенд физически не попадает в дерево, его не нужно вычищать
  файл за файлом.
- Explore-агент описал репозиторий, неожиданные находки и точечный перенос
  зафиксированы в `CLEANUP.md`.
- Перенесено с `newfront` точечно: слой `/api/v1` (`app/routers/api_v1/**`,
  `tests/test_api_v1.py`, 2 строки в `app/main.py`), `docs/mockups/{figma,blender}.html`,
  скилл `.claude/skills/studio-front`.
- Удалено: рабочая копия `frontend/` (untracked), 127 файлов
  `docs/design/design_review/**`, `newfront_local.db` + паттерн
  `*_local.db` добавлен в `.gitignore`.
- Добавлены материалы ребилда: `BUILD.md`, скиллы
  `.claude/skills/{newlife-product,newlife-universe,newlife-ui,newlife-check}`.
- Тесты до и после уборки совпадают: `pytest tests --ignore=tests/e2e` —
  **530 passed, 1 failed** (и на `newfront`/`before-rebuild`, и на
  `newfront-2` после переноса) — провал предсуществующий, не связан с
  уборкой (см. `CLEANUP.md`, раздел «Известные факты окружения»).
  `tests/test_api_v1.py` отдельно — 17/17.
- Полный прогон с `tests/e2e` в рамках Этапа 0 сознательно не делал — он
  перезаписывает PNG в `docs/design/design_review/`, а эта папка только
  что удалена по BUILD.md п.3; полный прогон (с e2e) — в конце ближайшей
  фазы, когда там появится что показывать.

## Этап 1. План — принят владельцем

Агент Plan написал `ARCHITECTURE.md`. Перед Этапом 2 владелец попросил
проверить, что ничего не потеряно при создании `newfront-2` от `master`:
подтверждено (`docs/knowledge/`, PRD/BRD/DECISIONS/спеки совпадают с `v2`,
единственная разница — скриншоты, которые и так удалены по BUILD.md п.3).
Скилл `design-system` восстановлен из `skills-missing.zip` (был пустым
каталогом-скелетом). Найден и задокументирован риск `.env` →
`DATABASE_URL` на живой Neon — для любого локального запуска использовать
переменную окружения `DATABASE_URL=sqlite:///./newfront_local.db`, `.env`
не трогать.

## Этап 2. Каркас — готово

`frontend/` (Vite+React+TS+Zustand): токены трёх тем, нижняя панель
5 вкладок, роутер (`react-router`, `basename=/app`), i18n ru/uz
(namespace-ключи для каркаса — не весь текст, это Этап 6), hooks/useTelegram,
`useScreenState` (loading/empty/error/no-access на каждом экране).
`app/main.py`: восстановлено монтирование `/app` → `frontend/dist` + SPA-
фолбэк для client-side роутинга. `render.yaml`: buildCommand собирает
фронтенд (не деплоил). Архитектурный барьер: `.oxlintrc.json` запрещает
импорт `three`/`@react-three/*`/`gsap` вне `src/three` и
`src/screens/universe` — проверено пробным импортом (oxlint ловит).

## Этап 3. Вселенная сфер — показана владельцу, нужна ещё полировка

Данные реальные: `GET /api/v1/profile/wheel` (11 планет) +
`GET /api/v1/today` (энергия/стресс ядра) — новых эндпоинтов не
потребовалось, как и предполагал `ARCHITECTURE.md`. Один `<Canvas>`,
лениво монтируется только на `/app/universe`. Проверено на реальном GPU
(Playwright, `channel=chrome`, рендерер ANGLE/Intel UHD через D3D11, не
SwiftShader): тап по планете → перелёт камеры по дуге (GSAP, 0.8с) →
обычный React-роут `/app/sphere/:id` вне Canvas — "доска с экранами" не
воспроизведена, чек-лист `ARCHITECTURE.md` §4 пройден по всем пунктам
кроме двух, найденных и исправленных по ходу (смещение вершин ядра →
гранёный шар — убрано, турбулентность теперь только в цвете; камера на
портретном 390×844 обрезала 8 из 11 планет — отодвинута и опущена).
Скриншоты: `docs/design/design_review/newfront/{universe-dark,
sphere-after-tap}.png`.

Известные грубые места (не блокируют показ, доделать до конца фазы):
подписи планет на близких орбитах местами перекрываются (нужна
screen-space проверка коллизий); бандл Вселенной 344.8 КБ gzip — у
границы бюджета 350 КБ; шрифты Unbounded/Golos Text на системном
фолбэке, не подключены локально; `weeksum` и 8/11 "неживых" сфер в
`sphere` — по плану честно "скоро" (Этап 5).

## Этапы 4+ — не начаты

Порядок по `ARCHITECTURE.md` §7: 4 (онбординг o1-o12, Сегодня/чек-ин,
привычки, неделя на реальных данных) → 5 (остальные экраны) →
6 (скорость/2D-режим/uz целиком) → 7 (приёмка по `newlife-check`).
