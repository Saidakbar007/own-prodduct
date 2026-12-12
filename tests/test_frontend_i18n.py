"""Полное покрытие frontend/src/i18n/uz.json (Этап 6 BUILD.md): ru.json и
uz.json должны иметь одинаковый набор ключей (иначе интерфейс для
узбекоязычных пользователей молча показывает русский ключ), а значения
uz.json не должны содержать кириллицу (признак забытого/скопированного
русского текста) кроме явных исключений — межъязычных подписей вида
"Язык / Til", где второе слово русское намеренно."""
import json
import re
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent / "frontend" / "src" / "i18n"

# Единственные ключи, где кириллица в uz.json намеренна (двуязычная подпись
# переключателя языка в самих настройках — пользователь должен увидеть
# оба варианта написания независимо от текущей локали).
CYRILLIC_ALLOWED_KEYS = {"settings.language_ru", "me.language_label"}

CYRILLIC_RE = re.compile(r"[Ѐ-ӿ]")
# Узбекский латинский алфавит использует "ʻ"/"oʻ"/"gʻ" (из кириллических
# ў/ғ) и апостроф tutuq belgisi — проверяем, что хотя бы одна из этих
# диграфий реально встречается где-то в файле (не просто транслитерация
# без характерных букв).
UZBEK_SPECIAL_RE = re.compile(r"oʻ|gʻ|ʻ|'")


def _load(name: str) -> dict:
    return json.loads((BASE / name).read_text(encoding="utf-8"))


def test_ru_and_uz_have_the_same_keys():
    ru = _load("ru.json")
    uz = _load("uz.json")
    missing_in_uz = sorted(set(ru) - set(uz))
    missing_in_ru = sorted(set(uz) - set(ru))
    assert not missing_in_uz, f"В uz.json не хватает {len(missing_in_uz)} ключей: {missing_in_uz[:20]}"
    assert not missing_in_ru, f"В ru.json не хватает {len(missing_in_ru)} ключей (лишние в uz.json): {missing_in_ru[:20]}"


def test_uz_values_have_no_leftover_cyrillic():
    uz = _load("uz.json")
    offenders = {
        key: value
        for key, value in uz.items()
        if key not in CYRILLIC_ALLOWED_KEYS and CYRILLIC_RE.search(value)
    }
    assert not offenders, f"В uz.json найдена кириллица (похоже на забытый русский текст): {offenders}"


def test_uz_json_uses_real_uzbek_latin_characters():
    uz = _load("uz.json")
    whole_text = " ".join(uz.values())
    assert UZBEK_SPECIAL_RE.search(whole_text), "В uz.json не найдено ни одного oʻ/gʻ/апострофа — похоже на нетронутый список значений"


def test_ru_json_has_no_duplicate_keys():
    # json.loads молча перезатирает дубли — проверяем по тексту файла, что
    # дублей не было в исходнике (иначе что-то потерялось при правке).
    import collections

    text = (BASE / "ru.json").read_text(encoding="utf-8")
    keys = re.findall(r'^\s*"([a-zA-Z0-9_.${}]+)":', text, re.M)
    dups = [k for k, c in collections.Counter(keys).items() if c > 1]
    assert not dups, f"Повторяющиеся ключи в ru.json: {dups}"
