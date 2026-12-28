import { expect, type Page } from '@playwright/test';

export const click = (p: Page, name: string | RegExp) => p.getByRole('button', { name }).first().click();
export const heading = (p: Page, name: string | RegExp) => expect(p.getByRole('heading', { name }).first()).toBeVisible();

const fill = async (p: Page, label: string, v: string) => { const e = p.getByLabel(label, { exact: true }); await e.fill(v); await e.blur(); };
const pick = (p: Page, question: string, answer: string) => p.getByRole('group', { name: question }).getByRole('button', { name: answer, exact: true }).click();
const h1 = (p: Page, name: string) => expect(p.getByRole('heading', { level: 1, name })).toBeVisible();

/** Анкета взрослого до экрана с программами. */
export async function quiz(p: Page, o: { goal?: string; age?: string; body?: [string, string]; health?: string[]; allowed?: boolean; bench?: [string, string]; sphere?: string; place?: 'gym' | 'home' } = {}) {
  await p.goto('./');
  await click(p, 'Начать');
  await click(p, '18 или больше');
  await click(p, /^Тренировки/);
  await click(p, new RegExp(o.goal ?? 'Набрать мышцы'));
  await click(p, 'Мужской');
  await fill(p, 'Возраст, лет', o.age ?? '28');
  await fill(p, 'Рост, см', '180');
  await fill(p, 'Вес, кг', '80');
  await click(p, 'Дальше');
  await h1(p, 'Как здоровье?');
  for (const x of o.health ?? []) await p.getByText(x, { exact: true }).click();
  await click(p, o.health ? 'Дальше' : 'Ничего из этого');
  if (o.health) await click(p, o.allowed ? 'Врач уже разрешил нагрузку' : 'Пока только знания');
  if (!o.health || o.allowed) await body(p, o);
  await h1(p, 'Что прокачаем кроме тела?');
  if (o.sphere) await click(p, o.sphere);
  await click(p, o.sphere ? /Дальше/ : 'Пока только тело');
}
async function body(p: Page, o: { bench?: [string, string]; place?: 'gym' | 'home' }) {
  await click(p, 'Ничего');
  await click(p, 'Дальше');
  await click(p, 'От полугода до 2–3 лет');
  await click(p, 'Нет, тренируюсь регулярно');
  await click(p, o.place === 'home' ? /^Дома/ : /^В зале/);
  if (o.place === 'home') await click(p, 'Ничего, только своё тело');
  else await click(p, 'Обычный зал: отметить всё');
  await click(p, 'Дальше');
  if (o.place !== 'home') {
    await fill(p, 'Самая тяжёлая гантель или гиря, кг', '40');
    await fill(p, 'Наименьшая прибавка на штангу, две стороны вместе, кг', '2,5');
    await click(p, 'Дальше');
    await h1(p, 'Знаешь свои рабочие веса?');
    if (o.bench) { await fill(p, 'Жим лёжа: вес, кг', o.bench[0]); await fill(p, 'Жим лёжа: повторы', o.bench[1]); }
    await click(p, o.bench ? 'Дальше' : 'Пропустить');
  }
  await h1(p, 'Есть цель в конкретном упражнении?');
  await click(p, 'Пропустить');
  await h1(p, 'Сколько раз подряд?');
  await click(p, 'Пропустить');
  await rest(p);
  await click(p, 'Всё равномерно');
  await click(p, 'Дальше');
  await click(p, /Выбери за меня/);
}
/** Восстановление, другой спорт и дни: эти вопросы общие для всех возрастов. */
export async function rest(p: Page) {
  await fill(p, 'Обычный сон, часов', '8');
  for (const g of await p.getByRole('group').all()) await g.getByRole('button').nth(1).click();
  await click(p, 'Дальше');
  await p.locator('.option').first().click();
  await h1(p, 'Когда можешь тренироваться?');
  for (const d of ['Пн', 'Ср', 'Пт']) await p.getByRole('button', { name: d, exact: true }).click();
  await pick(p, 'Сколько минут на тренировку?', '60');
  await click(p, 'Дальше');
}
export async function adult(p: Page, o: Parameters<typeof quiz>[1] = {}) {
  await quiz(p, o);
  await click(p, 'Подобрать программу');
  await heading(p, 'Твоя программа');
  await p.locator('.pick-top').click();
  await click(p, 'Начать программу');
  await heading(p, /Сегодня тренировка|Можно начинать/);
}
/** Проверка перед тренировкой с хорошими ответами. */
export async function ready(p: Page) {
  await heading(p, 'Как ты сегодня?');
  for (const [q, a] of [['Есть что-то из этого?', 'Нет'], ['Сколько часов сна?', '8'], ['Сколько раз сегодня была еда?', '3'], ['Какая была еда?', 'Нормальная еда'], ['Сколько сил?', '4'], ['Что ещё болит после прошлых тренировок?', 'Ничего'], ['Другая нагрузка за сутки?', 'Нет'], ['Стресс', '2'], ['Боль в суставах или спине', 'Нет'], ['Когда последний приём пищи?', '1–3 часа назад']]) await pick(p, q, a);
  await click(p, 'Дальше');
  await click(p, 'К тренировке');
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
      // ряд фильтров на телефоне нарочно листается вбок
      if (!e.closest('.filter.line') && r.width && (r.right > w + 1 || r.left < -1)) out.push(`${e.tagName} ${e.textContent?.slice(0, 30)}`);
      if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push(`обрезан ${e.tagName} ${e.textContent?.slice(0, 40)}`);
    }
    return out;
  });
  expect.soft(bad, where).toEqual([]);
}
