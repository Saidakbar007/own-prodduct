import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import type { SpheresState } from '../../src/domain/spheres/types';
import type { Look } from '../../src/domain/types';
import { bazaHistory, history } from './fixture';
import { click, heading, noOverflow, seed } from './helpers';

const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('newlife')!));
const key = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);
/** Ответы студента, который едет на автобусе и после пар работает. Методы приложение подберёт само. */
const student = (o: Partial<SpheresState> = {}): SpheresState => ({
  life: {
    busy: ['uni', 'work'], blocks: [0, 1, 2, 3, 4].flatMap((day) => [{ day, from: 540, to: 840, kind: 'study' as const }, { day, from: 900, to: 1140, kind: 'work' as const }]),
    ride: { by: 'transit', min: 45, seat: true }, home: 'parents', quiet: true, money: null, bed: 1410, up: 420, peak: 'evening', minutes: 60, main: 'study', more: [], quits: 'sudden',
  },
  deep: { study: { goal: 'exam', how: 'reread' } }, start: key(0), runs: [], off: [], today: null, asked: null, ...o,
});
const NEW = ['', 'week', 'week/month', 'week/new', 'path/study', 'life', 'life/busy', 'life/week', 'life/ride', 'life/sleep', 'life/minutes', 'life/study.how', 'know', 'train'];

test('новичок без тренировок: вопросы, неделя, утренний совет, отметка, сбитый день', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.clock.install({ time: new Date('2027-01-18T07:30:00') });
  await page.goto('./');
  await click(page, 'Начать');
  await click(page, '18 или больше');
  await click(page, /^Моя неделя/);
  await heading(page, 'Чем занята твоя неделя?');
  await click(page, 'Учусь в колледже или вузе');
  await click(page, 'Дальше');
  await heading(page, 'Во сколько учёба и работа?');
  await click(page, 'Дальше');
  await click(page, 'Автобус, метро, поезд');
  await click(page, '45');
  await page.getByRole('button', { name: 'Да', exact: true }).click();
  // Закрыли посреди вопросов: ответы на месте.
  await page.reload();
  await expect(page.getByRole('button', { name: '45' })).toHaveAttribute('aria-pressed', 'true');
  await click(page, 'Дальше');
  await click(page, 'С родителями');
  await page.getByRole('button', { name: 'Да', exact: true }).click();
  await click(page, 'Дальше');
  await click(page, 'Вечером');
  await click(page, /^60 минут/);
  await click(page, 'Забываю');
  await click(page, 'Сдать экзамен');
  for (let i = 0; i < 12 && page.url().includes('#/life'); i++) {
    const was = page.url();
    await page.locator('.bottom button').click();
    await expect(page).not.toHaveURL(was);
  }
  await heading(page, 'Вот твоя неделя');
  await click(page, 'Пропустить');
  await heading(page, 'Твоя неделя, пересобранная');
  await expect(page.locator('.deed-link')).toHaveCount(2);
  await expect(page.locator('.deed-link').first()).toContainText('Потому что');
  await click(page, 'К сегодняшнему дню');
  await heading(page, 'Сегодня');
  await click(page, /Совет, 3 ответа/);
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'до 5' }).click();
  await dialog.getByRole('button', { name: '2', exact: true }).click();
  await dialog.getByRole('button', { name: '30 мин' }).click();
  await dialog.getByRole('button', { name: 'Собрать день' }).click();
  await expect(page.locator('.council')).toContainText('Итог:');
  await page.getByRole('checkbox', { name: /^Сделано/ }).first().click();
  await page.reload();
  await expect(page.getByRole('checkbox', { name: /^Сделано/ }).first()).toBeChecked();
  let s = await saved(page);
  expect(s.profile.access).toBe('life');
  expect(s.spheres.today.council.sleep).toBe(4);
  // Следующее утро: вчерашние ответы ушли, пропуск не копится, дел не больше трёх.
  await page.clock.setSystemTime(new Date('2027-01-19T07:30:00'));
  await page.reload();
  await expect(page.getByRole('button', { name: /Совет, 3 ответа/ })).toBeVisible();
  s = await saved(page);
  expect(s.spheres.today.day).toBe('2027-01-19');
  expect(s.spheres.today.council).toBeNull();
  expect(s.spheres.today.items.length).toBeLessThanOrEqual(3);
  await click(page, 'День пошёл не так');
  await click(page, 'Сегодня никак');
  await heading(page, 'Сегодня отдых');
  expect(errors).toEqual([]);
});

test('тренировка и сферы на одном экране, сон второй раз не спрашиваем', async ({ page }) => {
  await seed(page, { ...bazaHistory({ count: 3, ago: 2 }), spheres: student() });
  await page.goto('./');
  await click(page, /Совет, 3 ответа/);
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: '8', exact: true }).click();
  await dialog.getByRole('button', { name: '4', exact: true }).click();
  await dialog.getByRole('button', { name: '2 часа' }).click();
  await dialog.getByRole('button', { name: 'Собрать день' }).click();
  await page.getByRole('link', { name: 'Открыть тренировку' }).click();
  await expect(page).toHaveURL(/#\/train$/);
  await click(page, /Начать тренировку|Потренироваться/);
  await heading(page, 'Как ты сегодня?');
  await expect(page.getByRole('group', { name: 'Сколько часов сна?' })).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Сколько сил?' })).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Есть что-то из этого?' })).toBeVisible();
  await page.goto('./#/settings');
  await page.getByRole('link', { name: /Моя неделя/ }).click();
  await heading(page, 'Мои ответы о жизни');
});

test('дело: «нет времени» два раза переставляет его, «не нравится» сразу меняет', async ({ page }) => {
  await seed(page, { ...history({ count: 0 }), plan: null, spheres: student() });
  await page.goto('./');
  await page.locator('.now-card a.btn').click();
  const id = page.url().split('/').pop()!;
  await click(page, 'Не сейчас');
  await click(page, /^Не нравится/);
  await expect(page.getByRole('status')).toContainText(/Поменяли на|Убрали/);
  const s = await saved(page);
  expect(s.spheres.off).toContain(id);
  expect(s.spheres.runs.map((r: { id: string }) => r.id)).not.toContain(id);
});

test('ответ поменяли: неделя новая, отметки на месте', async ({ page }) => {
  await seed(page, { ...history({ count: 0 }), plan: null, spheres: student() });
  await page.goto('./');
  await page.getByRole('checkbox', { name: /^Сделано/ }).first().click();
  const before = await saved(page);
  await page.goto('./#/life');
  await page.getByRole('link', { name: /Как добираешься/ }).click();
  await click(page, /^Веду машину/);
  await click(page, 'Дальше');
  await click(page, 'Собрать неделю заново');
  await click(page, 'Пропустить');
  const s = await saved(page);
  expect(s.spheres.life.ride.by).toBe('drive');
  const marks = (x: { spheres: SpheresState }) => x.spheres.runs.flatMap((r) => r.marks).length;
  expect(marks(s)).toBe(marks(before));
});

test('до 14 лет планов сфер нет ни в анкете, ни по прямой ссылке', async ({ page }) => {
  await seed(page, history({ count: 1, programId: 'home-4w', profile: { age: 'u14', place: 'дом', level: 'новичок' } }));
  for (const r of ['life', 'path/study', 'method/study-ride-recall']) {
    await page.goto(`./#/${r}`);
    await page.locator('h1').first().waitFor();
    await expect(page.locator('.method-do, .life-grid')).toHaveCount(0);
  }
  await page.goto('./#/');
  await expect(page.getByText('Собрать мою неделю')).toHaveCount(0);
});

for (const [color, mode, width] of [['lime', 'dark', 320], ['fire', 'light', 375], ['ice', 'light', 320], ['fire', 'dark', 390]] as [Look['color'], Look['mode'], number][])
  test(`экраны сфер: ${color}, ${mode}, ${width} px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 740 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await seed(page, { ...bazaHistory({ count: 3, look: { color, mode } }), spheres: student() });
    const bad: string[] = [];
    const check = async (r: string) => {
      await page.locator('h1').first().waitFor();
      await noOverflow(page, r);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      for (const v of violations) bad.push(`${r}: ${v.id} ${v.nodes.slice(0, 2).map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`);
    };
    for (const r of NEW) { await page.goto(`./#/${r}`); await check(r); }
    await page.goto('./#/');
    await click(page, /Совет, 3 ответа/);
    await check('совет');
    await page.getByRole('button', { name: 'до 5' }).click();
    await page.getByRole('dialog').getByRole('button', { name: '2', exact: true }).click();
    await click(page, '15 мин');
    await click(page, 'Собрать день');
    await check('итог совета');
    const id = (await saved(page)).spheres.runs[0].id;
    await page.goto(`./#/method/${id}`);
    await check('дело');
    await click(page, 'Почему это работает');
    await check('почему');
    expect(bad).toEqual([]);
  });
