"""Контент экрана "Сфера" для всех 11 сфер (INTEGRATE.md,
content/sphere_pages/*.yaml, app/newlife/sphere_pages.py)."""

from app.newlife.sphere_pages import load_sphere_pages
from app.newlife.spheres import SPHERE_IDS


def test_all_eleven_spheres_have_a_page():
    pages = load_sphere_pages()
    assert set(pages.keys()) == set(SPHERE_IDS)


def test_every_page_has_four_stages_in_order():
    for sphere_id, page in load_sphere_pages().items():
        assert len(page.stages) == 4, sphere_id
        assert [s.n for s in page.stages] == [1, 2, 3, 4], sphere_id


def test_every_page_has_how_to_and_mistakes():
    for sphere_id, page in load_sphere_pages().items():
        assert len(page.how_to) >= 4, sphere_id
        assert len(page.mistakes) >= 4, sphere_id


def test_outlook_covers_30_60_90_days():
    for sphere_id, page in load_sphere_pages().items():
        periods = sorted(item.period for item in page.outlook.items)
        assert periods == [30, 60, 90], sphere_id
        assert page.outlook.note.strip(), sphere_id


def test_observable_outlook_is_not_measurable():
    """kind: observable означает отсутствие числовых прогнозов — значения
    должны быть описательным текстом, не чистым числом/процентом (INTEGRATE.md
    п.2: "не превращай такие формулировки в проценты и графики")."""
    for sphere_id, page in load_sphere_pages().items():
        if page.outlook.kind != "observable":
            continue
        for item in page.outlook.items:
            assert not item.value.strip().endswith("%"), sphere_id


def test_every_page_has_at_least_one_source_with_a_url():
    for sphere_id, page in load_sphere_pages().items():
        assert len(page.sources) >= 1, sphere_id
        for source in page.sources:
            assert source.url.startswith("http"), sphere_id


def test_page_id_matches_file_name():
    from pathlib import Path

    base = Path(__file__).resolve().parent.parent / "content" / "sphere_pages"
    for path in base.glob("*.yaml"):
        pages = load_sphere_pages()
        assert pages[path.stem].id == path.stem
