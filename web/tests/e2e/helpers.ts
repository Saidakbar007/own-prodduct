import { expect, type Page } from '@playwright/test';

export const click = (p: Page, name: string | RegExp) => p.getByRole('button', { name }).first().click();
export const heading = (p: Page, name: string | RegExp) => expect(p.getByRole('heading', { name }).first()).toBeVisible();

export async function adult(p: Page, o: { place?: RegExp; answers?: string[]; goal?: string; sphere?: string } = {}) {
  await p.goto('./');
  await click(p, 'Начать');
  await click(p, '18 или больше');
  await click(p, new RegExp(o.goal ?? 'Набрать мышцы'));
  if (o.sphere) await click(p, o.sphere);
  await click(p, o.sphere ? /Дальше/ : 'Пока только тело');
  await click(p, o.place ?? /В зале/);
  for (const a of o.answers ?? ['2–12', 'меньше месяца назад', 'уверенно, с мелкими ошибками']) await p.getByRole('button', { name: a, exact: true }).click();
  await click(p, 'Дальше');
  await expect(p.getByRole('heading', { name: /Какие веса берёшь|Как здоровье/ })).toBeVisible();
  if (await p.getByRole('heading', { name: 'Какие веса берёшь?' }).isVisible()) await click(p, 'Пропустить');
  await click(p, 'Ничего из этого');
  await click(p, 'Дальше');
  await click(p, 'Дальше');
  await click(p, 'Готово');
}

/** Кладёт в телефон готовую историю тренировок, посчитанную самим приложением. */
export async function seed(p: Page, state: unknown) {
  await p.addInitScript((s) => { if (!localStorage.getItem('newlife')) localStorage.setItem('newlife', s); }, JSON.stringify(state));
}

export async function noOverflow(p: Page, where: string) {
  const bad = await p.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const out: string[] = [];
    if (document.documentElement.scrollWidth > w) out.push(`страница ${document.documentElement.scrollWidth} > ${w}`);
    for (const e of document.querySelectorAll('button, h1, h2, a, .card')) {
      if (e.classList.contains('sr')) continue; // заголовок только для чтения с экрана
      const r = e.getBoundingClientRect();
      if (r.width && (r.right > w + 1 || r.left < -1)) out.push(`${e.tagName} ${e.textContent?.slice(0, 30)}`);
      if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push(`обрезан ${e.tagName} ${e.textContent?.slice(0, 40)}`);
    }
    return out;
  });
  expect.soft(bad, where).toEqual([]);
}
