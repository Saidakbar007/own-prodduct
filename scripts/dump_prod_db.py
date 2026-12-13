"""Полный дамп прод-базы (Neon) перед слиянием newfront-2 в master —
безопасная точка отката данных. pg_dump/psql на этой машине не установлены
(проверено), поэтому дамп делается средствами уже имеющегося в проекте
psycopg3: по каждой таблице SQLModel — полный `SELECT *`, сохранённый как
JSON (список строк-словарей), плюс манифест с числом строк и временем
снятия. Это НЕ бинарный/SQL-формат pg_dump, но содержит абсолютно все
данные каждой таблицы — для восстановления вручную (INSERT по JSON) или
для сверки "ничего не потерялось" этого достаточно; быстрее и безопаснее,
чем ставить на машину незнакомый инсталлятор PostgreSQL ради одной
операции.

ВАЖНО: ничего из DATABASE_URL (включая пароль) никогда не печатается —
только redacted-версия (схема+хост) для подтверждения цели.

Запуск (читает .env, сам НЕ трогает .env):
    .venv/Scripts/python.exe scripts/dump_prod_db.py
"""

import datetime
import decimal
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv  # noqa: E402

load_dotenv()  # тот же .env, что использует app/main.py — не трогаем, только читаем

raw_url = os.environ.get("DATABASE_URL")
if not raw_url or "postgres" not in raw_url:
    print("ОСТАНОВКА: DATABASE_URL в .env не похож на Postgres (пусто или не содержит 'postgres') — "
          "дамп прод-базы делать не из чего. Значение не печатаю.")
    sys.exit(1)


def redact(url: str) -> str:
    parts = urlsplit(url)
    netloc = parts.hostname or "?"
    if parts.port:
        netloc += f":{parts.port}"
    return urlunsplit((parts.scheme, netloc, parts.path, "", ""))


print("Цель дампа (без пароля):", redact(raw_url))

from app.database import normalize_database_url  # noqa: E402

os.environ["DATABASE_URL"] = raw_url  # на случай, если normalize создаёт новую строку ниже
db_url = normalize_database_url(raw_url)

import sqlalchemy  # noqa: E402
from sqlmodel import SQLModel, create_engine  # noqa: E402

import app.models  # noqa: E402,F401  — регистрирует все таблицы в SQLModel.metadata

OUT_DIR = Path.home() / "OneDrive" / "Desktop" / f"newlife-prod-backup-{datetime.date.today().isoformat()}"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def default_serializer(obj):
    if isinstance(obj, (datetime.datetime, datetime.date)):
        return obj.isoformat()
    if isinstance(obj, decimal.Decimal):
        return float(obj)
    raise TypeError(f"не знаю, как сериализовать {type(obj)}")


def main():
    engine = create_engine(db_url, echo=False)
    manifest = {"taken_at": datetime.datetime.now(datetime.timezone.utc).isoformat(), "target": redact(raw_url), "tables": {}}

    with engine.connect() as conn:
        for table in SQLModel.metadata.sorted_tables:
            name = table.name
            result = conn.execute(sqlalchemy.text(f'SELECT * FROM "{name}"'))
            rows = [dict(row._mapping) for row in result]
            out_path = OUT_DIR / f"{name}.json"
            out_path.write_text(
                json.dumps(rows, ensure_ascii=False, default=default_serializer, indent=2),
                encoding="utf-8",
            )
            manifest["tables"][name] = len(rows)
            print(f"  {name}: {len(rows)} строк -> {out_path.name}")

    (OUT_DIR / "_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\nГотово. Дамп в:", OUT_DIR)
    print("Таблиц:", len(manifest["tables"]), "| всего строк:", sum(manifest["tables"].values()))


if __name__ == "__main__":
    main()
