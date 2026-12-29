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
  deep: { study: { goal: 'exam', how: 'reread' } }, start: key(0), runs: [], off: [], today: null, asked: null, topics: [], words: [], nights: [], gauges: [], ...o,
});
const topic = (id: number, t: string, r: ('yes' | 'part' | 'no')[], due: string) => ({ id, t, box: r.at(-1) === 'yes' ? r.length : 0, due, seen: r.map((x, i) => ({ day: key(r.length - i), r: x })) });
const TOPICS = [topic(1, 'Законы Ньютона', ['yes', 'yes'], key(-3)), topic(2, 'Работа и мощность', ['no'], key(0)), topic(3, 'Электромагнитная индукция и правило Ленца', ['part'], key(0)), topic(4, 'Оптика', [], key(0))];
const NEW = ['', 'week', 'week/month', 'week/new', 'path/study', 'life', 'life/busy', 'life/week', 'life/ride', 'life/sleep', 'life/minutes', 'life/study.how', 'know', 'train', 'exam', 'exam/add', 'exam/go', 'gauge/study', 'path/money', 'help/debt', 'life/main', 'life/more', 'life/money.leak', 'path/talk', 'path/career', 'path/calm', 'speak/minute', 'speak/interview', 'evening', 'method/talk-critic', 'path/character', 'word', 'help/habit', 'gauge/character', 'life/character.habit'];

test('новичок без тренировок: вопросы, неделя, утренний совет, отметка, сбитый день', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.clock.install({ time: new Date('2027-01-18T07:30:00') });
  await page.goto('./');
  await click(page, 'Начать');
  await click(page, '18 или больше');
  await click(page, /^Моя неделя/);
  await click(page, /^Учёба и внимание/);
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
  await click(page, 'Впритык');
  await click(page, 'Дальше');
  await click(page, 'Вечером');
  await click(page, /^60 минут/);
  await click(page, 'Пока только главное');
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
  await seed(page, { ...bazaHistory({ count: 3, ago: 2, trainToday: true }), spheres: student() });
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

test('алкоголь или ставки: сначала помощь, потом шаг к близкому, про обещания не спрашиваем', async ({ page }) => {
  const at = (v: string) => ({ ...history({ count: 0 }), plan: null, spheres: student({ life: { ...student().life, main: 'character' }, deep: { character: { goal: 'break', habit: v } } }) });
  await seed(page, at('phone'));
  await page.goto('./#/life/character.habit');
  await click(page, /^Алкоголь или наркотики/);
  for (let i = 0; i < 12 && page.url().includes('#/life'); i++) { const was = page.url(); await page.locator('.bottom button').last().click(); await expect(page).not.toHaveURL(was); }
  await heading(page, 'Это лечится');
  await expect(page.locator('a[href="tel:103"]').first()).toBeVisible();
  await click(page, 'Дальше, к моей неделе');
  await heading(page, 'Вот твоя неделя');
  await expect.poll(async () => (await saved(page)).spheres.runs.length).toBeGreaterThan(0);
  expect((await saved(page)).spheres.runs[0].id).toBe('character-help-one');
  await page.goto('./#/');
  await heading(page, 'Сегодня');
  await expect(page.locator('a[href="#/word"]')).toHaveCount(0);
  await page.goto('./#/gauge/character');
  await expect(page.locator('.card')).toHaveCount(1);
});
test('слово дня: взял, уменьшил, ответил', async ({ page }) => {
  await seed(page, { ...history({ count: 0 }), plan: null, spheres: student() });
  await page.goto('./#/word');
  await page.getByLabel('Моё слово').fill('напишу три страницы');
  await click(page, 'Беру');
  await click(page, 'Уменьшить слово');
  await page.getByLabel('Моё слово').fill('напишу абзац');
  await click(page, 'Беру');
  await click(page, 'Да');
  await expect(page.locator('.know-n')).toContainText('из 1 сдержано');
  expect((await saved(page)).spheres.words).toHaveLength(1);
});

test('экзамен сегодня: темы, подход, забытое ещё раз, карта и замер', async ({ page }) => {
  await seed(page, { ...history({ count: 0 }), plan: null, spheres: student() });
  await page.goto('./#/path/study');
  await page.getByRole('link', { name: /Экзамен сегодня/ }).click();
  await page.getByLabel('Твои темы').fill('1. Сила\n2. Работа\n2. Работа');
  await click(page, 'Добавить 2 темы');
  await click(page, 'Начать, 2 темы');
  await expect(page).toHaveURL(/exam\/go/);
  await expect(page.locator('.exam h1')).toBeVisible();
  const lost = await page.locator('h1').innerText();
  await click(page, 'Нет');
  await click(page, 'Вспомнил');
  await expect(page.locator('h1')).toHaveText(lost, { ignoreCase: true });
  await click(page, 'Вспомнил');
  await heading(page, 'Сразу вышло 1 из 2');
  await click(page, 'К карте тем');
  await expect(page.locator('.know-n')).toContainText('из 2 тем');
  expect((await saved(page)).spheres.topics.map((t: { box: number }) => t.box).sort()).toEqual([0, 1]);
  await page.goto('./#/');
  await page.getByRole('link', { name: /Точка отсчёта/ }).click();
  await page.locator('.gauge input').first().fill('4');
  await page.locator('.gauge input').first().blur();
  await click(page, 'Запомнить');
  await expect(page.getByRole('link', { name: /Точка отсчёта/ })).toHaveCount(0);
  await page.goto('./#/path/study');
  await expect(page.getByText('4 из 10')).toBeVisible();
});

test('деньги: просрочка сначала ведёт к помощи, покупка видна в днях', async ({ page }) => {
  const base = student();
  await seed(page, { ...history({ count: 0 }), plan: null, cushion: { goal: 1_000_000, have: 1_000_000, save: 50_000 }, spheres: student({ life: { ...base.life, main: 'money' }, deep: { money: { goal: 'debt' } } }) });
  await page.goto('./#/life/money.debts');
  await click(page, 'Уже есть просрочка');
  await click(page, 'Дальше');
  await click(page, 'Собрать неделю заново');
  await heading(page, 'Долг не платится');
  await expect(page.getByRole('link', { name: /102/ })).toBeVisible();
  await click(page, 'Дальше, к моей неделе');
  await click(page, 'Пропустить');
  await click(page, 'К сегодняшнему дню');
  await page.goto('./#/tool/cushion');
  const spend = page.getByLabel('Обязательные траты в месяц, сум', { exact: true });
  await spend.fill('3000000');
  await spend.blur();
  await expect(page.locator('.know-n')).toContainText('10');
  await page.getByRole('button', { name: /Сколько дней она заберёт/ }).click();
  const price = page.getByLabel('Сколько стоит, сум', { exact: true });
  await price.fill('500000');
  await price.blur();
  await expect(page.getByRole('dialog')).toContainText('Останется 5 дней');
  await click(page, 'Понятно');
  await page.goto('./#/');
  await expect(page.locator('.mini').first()).toContainText('дней запаса');
});

test.describe('голос', () => {
  test.use({ permissions: ['microphone'] });
  test('«Минута»: запись остаётся на телефоне, слушается и удаляется, в копию не входит', async ({ page }) => {
    const bad: string[] = [];
    page.on('console', (m) => m.type() === 'error' && bad.push(m.text()));
    await seed(page, { ...history({ count: 0 }), plan: null, spheres: student({ life: { ...student().life, main: 'talk' }, deep: { talk: { goal: 'sure' } } }) });
    await page.goto('./#/speak/minute');
    await click(page, 'Начать с записью голоса');
    await expect(page.getByText('Идёт запись')).toBeVisible();
    await page.waitForTimeout(1500);
    await click(page, 'Закончить');
    await heading(page, 'Спроси себя');
    await expect(page.locator('.clip')).toHaveCount(1);
    await page.reload();
    await expect(page.locator('.clip')).toHaveCount(1);
    await page.getByRole('button', { name: /^Слушать/ }).click();
    await expect.poll(() => page.locator('audio').evaluate((a: HTMLAudioElement) => a.readyState)).toBeGreaterThan(1);
    expect(await page.evaluate(() => localStorage.getItem('newlife'))).not.toContain('blob');
    await page.getByRole('button', { name: /^Удалить запись/ }).click();
    await expect(page.locator('.clip')).toHaveCount(0);
    expect(bad).toEqual([]);
  });
});
test('микрофон закрыт: тренажёр работает без записи', async ({ page }) => {
  await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError')); });
  await seed(page, { ...history({ count: 0 }), plan: null, spheres: student({ life: { ...student().life, main: 'career' }, deep: { career: { goal: 'interview' } } }) });
  await page.goto('./#/speak/interview');
  await click(page, 'Начать с записью голоса');
  await expect(page.getByRole('status')).toContainText('Микрофон закрыт');
  await click(page, 'Начать, 2 мин');
  await click(page, 'Закончить');
  await heading(page, 'Спроси себя');
});
test('через 4 недели: повтор замера, честный итог, картинка, новый круг', async ({ page }) => {
  await seed(page, { ...history({ count: 0 }), plan: null, spheres: student({ start: key(29), gauges: [{ sphere: 'study', id: 'recall', day: key(28), v: 4 }, { sphere: 'study', id: 'focus', day: key(28), v: 20 }] }) });
  await page.goto('./');
  await page.getByRole('link', { name: /Сравним, что изменилось/ }).click();
  await page.getByRole('link', { name: 'Учёба и внимание' }).click();
  for (const [i, v] of ['7', '20'].entries()) { await page.locator('.gauge input').nth(i).fill(v); await page.locator('.gauge input').nth(i).blur(); }
  await click(page, 'Запомнить');
  await expect(page.locator('.was').first()).toContainText('Лучше на 3');
  await expect(page.locator('.was').nth(1)).toContainText('Без изменений');
  await noOverflow(page, 'proof');
  await click(page, 'Следующие 4 недели');
  await click(page, 'Пропустить');
  expect((await saved(page)).spheres.start).toBe(key(0));
});
test('отбой: шаги до конца, здоровому не советуем врача', async ({ page }) => {
  await seed(page, { ...history({ count: 0 }), plan: null, spheres: student({ life: { ...student().life, main: 'calm' }, deep: { calm: { goal: 'fall', signs: 'no' } } }) });
  await page.goto('./#/path/calm');
  await click(page, /^Показать все/);
  await expect(page.getByText('Запишись к врачу')).toHaveCount(0);
  await page.getByRole('link', { name: /Отбой/ }).click();
  await click(page, /^Коротко/);
  for (let i = 0; i < 4; i++) await click(page, 'Дальше');
  await click(page, 'Закончить');
  await heading(page, 'Спокойной ночи');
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

test('без интернета: дело, отметка и тренажёр работают', async ({ page, context }) => {
  await seed(page, { ...history({ count: 0 }), plan: null, spheres: student({ topics: TOPICS }) });
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => (await caches.keys()).length > 0);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await heading(page, 'Сегодня');
  for (const r of ['week', 'path/money', 'path/calm', 'evening', 'speak/minute', 'help/debt']) {
    await page.goto(`./#/${r}`);
    await page.locator('h1').first().waitFor();
    await expect(page.getByText('Экран не открылся')).toHaveCount(0);
  }
  await page.goto('./#/exam/go');
  await expect(page.locator('h1').first()).toBeVisible();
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

for (const [color, mode, width, font] of [['lime', 'dark', 320, 16], ['fire', 'light', 375, 16], ['ice', 'light', 320, 16], ['fire', 'dark', 390, 16], ['lime', 'light', 375, 24], ['ice', 'dark', 320, 22]] as [Look['color'], Look['mode'], number, number][])
  test(`экраны сфер: ${color}, ${mode}, ${width} px, шрифт ${font}`, async ({ page }) => {
    if (font !== 16) await (await page.context().newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: font, fixed: font } });
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 740 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await seed(page, { ...bazaHistory({ count: 3, look: { color, mode } }), spheres: student({ topics: TOPICS, life: { ...student().life, more: ['money', 'calm'] } }) });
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

/** Ошибки, найденные на живом сайте 28 декабря 2026 года. */
test.describe('ошибки живой версии', () => {
  const base = (sp: Partial<SpheresState>) => ({ ...history({ count: 0 }), plan: null, spheres: student(sp) });
  const calm = (o: Partial<SpheresState['life']> = {}) => ({ ...student().life, ...o });
  test('«Слово» не берёт опасную фразу, помощь остаётся', async ({ page }) => {
    await seed(page, base({ life: calm({ main: 'character' }), deep: { character: { goal: 'word' } }, words: [{ day: key(0), t: 'покончить с собой', r: null }] }));
    await page.goto('./#/word');
    await heading(page, 'Что сделаешь сегодня?');
    await page.getByLabel('Моё слово').fill('покончить с собой');
    await expect(page.getByRole('button', { name: 'Беру' })).toBeDisabled();
    await expect(page.locator('a[href^="tel:"], a[href*="emo-crisis"], button:has-text("Когда")').first()).toBeVisible();
    await page.goto('./#/');
    await expect(page.getByText('покончить с собой')).toHaveCount(0);
  });
  test('возраст «меньше 14»: план сфер скрыт, записи целы', async ({ page }) => {
    await seed(page, base({ life: calm({ main: 'money' }), deep: { money: { goal: 'debt' } } }));
    await page.goto('./#/');
    await expect(page.locator('.now-card, .line').first()).toBeVisible();
    await page.goto('./#/start/age');
    await click(page, 'Меньше 14');
    await click(page, /Без программы/);
    for (let i = 0; i < 5 && page.url().includes('#/start'); i++) { const was = page.url(); await page.locator('.bottom button').first().click(); await expect(page).not.toHaveURL(was); }
    expect((await saved(page)).profile.age).toBe('u14');
    for (const r of ['', 'week', 'word', 'proof', 'gauge/money', 'exam']) { await page.goto(`./#/${r}`); await page.locator('h1').first().waitFor(); await expect(page.locator('.now-card, .wg, .line')).toHaveCount(0); await expect(page.getByText('Моя неделя')).toHaveCount(0); }
    expect((await saved(page)).spheres.life.main).toBe('money');
  });
  test('ответ «просрочка» на «Сегодня» открывает помощь и меняет план', async ({ page }) => {
    await seed(page, base({ life: calm({ main: 'money', busy: ['pension'], blocks: [] }), start: key(2), deep: { money: { goal: 'debt', income: 'salary', percent: 'no', bills: 'half', reserve: 'none', leak: [], who: 'me' } } }));
    await page.goto('./#/');
    await click(page, /просрочка/);
    await heading(page, 'Долг не платится');
    await page.goto('./#/');
    await expect(page.locator('.line')).toContainText('Позвони первым');
  });
  test('«День пошёл не так» можно вернуть и выбрать заново', async ({ page }) => {
    await seed(page, base({}));
    await page.goto('./#/');
    await page.locator('.line-row').first().waitFor();
    const n = await page.locator('.line-row').count();
    expect(n).toBeGreaterThan(0);
    await click(page, 'День пошёл не так');
    await click(page, 'Сегодня никак');
    await heading(page, 'Сегодня отдых');
    await click(page, 'Другое время');
    await click(page, '10 минут');
    await click(page, 'Вернуть день');
    await expect(page.locator('.line-row')).toHaveCount(n);
    await expect(page.getByRole('button', { name: 'День пошёл не так' })).toBeVisible();
  });
  test('занятость поменяли: свои часы целы, новые просим проверить; брошенная правка не остаётся', async ({ page }) => {
    await seed(page, base({ life: calm({ busy: ['uni'], blocks: [0, 1, 2].map((day) => ({ day, from: 840, to: 1080, kind: 'study' as const })) }) }));
    await page.goto('./#/life/busy');
    await click(page, /^Работаю/);
    await click(page, 'Дальше');
    await heading(page, 'Во сколько учёба и работа?');
    await expect(page.locator('input[type=time]').first()).toHaveValue('14:00');
    await expect(page.locator('input[type=time]').nth(1)).toHaveValue('18:00');
    await expect(page.locator('input[type=time]').nth(2)).toHaveValue('19:00');
    await page.goto('./#/life');
    await page.getByRole('link', { name: /Сколько минут/ }).click();
    await click(page, /^15 минут/);
    await expect(page.getByRole('link', { name: /Сколько минут/ })).toContainText('15 минут');
    await page.goto('./#/');
    await heading(page, 'Сегодня');
    await page.goto('./#/life');
    await expect(page.getByRole('link', { name: /Сколько минут/ })).toContainText('60 минут');
  });
});

test.describe('полная проверка 29 декабря', () => {
  const base = (sp: Partial<SpheresState>) => ({ ...history({ count: 0 }), plan: null, spheres: student(sp) });
  test('экзамен позади: план по учёбе стоит, выбираем, что дальше', async ({ page }) => {
    await seed(page, base({ start: key(9), deep: { study: { goal: 'exam', how: 'reread', date: key(1) } } }));
    for (const r of ['', 'week', 'path/study']) {
      await page.goto(`./#/${r}`);
      await heading(page, 'Экзамен позади. Что дальше?');
      await expect(page.getByText('Экзамен по плану, неделя')).toHaveCount(0);
      await noOverflow(page, `экзамен позади ${r}`);
    }
    await page.goto('./#/');
    await click(page, 'Другая цель');
    await click(page, /^Вернуть внимание/);
    await expect(page).not.toHaveURL(/study\.goal/);
    // У новой цели могут открыться свои вопросы: пропускаем.
    for (let i = 0; i < 6 && !page.url().endsWith('#/life'); i++) { const was = page.url(); await page.locator('.bottom button').first().click(); await expect(page).not.toHaveURL(was); }
    await click(page, 'Собрать неделю заново');
    await click(page, 'Пропустить');
    await page.goto('./#/');
    await expect(page.getByText('Экзамен позади')).toHaveCount(0);
    await expect(page.locator('.line-row').first()).toBeVisible();
  });
  test('спорящие ответы: показываем и даём поменять', async ({ page }) => {
    await seed(page, base({ life: { ...student().life, main: 'career' }, deep: { career: { goal: 'grow' } } }));
    await page.goto('./#/life/career.exp');
    await page.locator('.option').first().click();
    await expect(page.getByText(/подходит, когда работа уже есть/)).toBeVisible();
    await noOverflow(page, 'спорящие ответы');
    await click(page, 'Поменять цель');
    await expect(page).toHaveURL(/career\.goal/);
  });
  test('экран сферы по прямой ссылке сразу правильный', async ({ page }) => {
    await seed(page, base({}));
    await page.goto('./#/path/study');
    await heading(page, 'Все методы');
    await expect(page.getByText('0 методов')).toHaveCount(0);
    await expect(page.getByText('Добавить в мою неделю')).toHaveCount(0);
  });
  test('у приседа видны и перед, и ягодицы сзади', async ({ page }) => {
    await seed(page, base({}));
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('./#/card/back-squat');
    await expect(page.locator('.maps .bodymap')).toHaveCount(2);
    for (const m of await page.locator('.maps .bodymap').all()) await expect(m).toBeVisible();
    const text = await page.locator('.ex-top b').boundingBox();
    expect(text!.x + text!.width).toBeLessThanOrEqual(304);
    await noOverflow(page, 'карта мышц');
  });
});
