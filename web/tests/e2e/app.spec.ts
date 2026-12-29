import { expect, test, type Page } from '@playwright/test';
import { startPrep } from '../../src/domain/peak';
import { bazaHistory, history } from './fixture';
import { adult, click, heading, noOverflow, quiz, ready, rest, seed } from './helpers';

const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('newlife')!));

test('взрослый: анкета, программа, проверка, вся тренировка, разбор, прогресс', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await adult(page, { bench: ['100', '1'] });
  await click(page, /Начать тренировку|Потренироваться сегодня/);
  await ready(page);
  const total = (await saved(page)).active.workout.items.flatMap((i: { sets: unknown[] }) => i.sets).length;
  let sets = 0;
  for (let i = 0; i < 60; i++) {
    if (await page.getByRole('heading', { name: 'Как прошло?' }).isVisible()) break;
    if (await page.getByRole('button', { name: 'Впиши вес' }).isVisible()) { const e = page.locator('.steppers input').first(); await e.fill('20'); await e.blur(); }
    await click(page, /Подход \d готов/);
    sets++;
    const rir = page.getByRole('dialog').getByRole('button', { name: '2', exact: true });
    if (await rir.isVisible()) await rir.click();
    await page.getByRole('dialog').getByRole('button', { name: /К следующему|Дальше|Закончить/ }).click();
  }
  expect(sets).toBe(total);
  await click(page, 'Закончить и посчитать');
  await heading(page, 'Первый блин на штанге');
  await expect(page.locator('.verdict')).not.toHaveCount(0);
  const s = await saved(page);
  expect(s.workouts).toHaveLength(1);
  expect(s.active).toBeNull();
  await click(page, 'Готово');
  await heading(page, 'На сегодня всё');
  await page.getByRole('link', { name: 'Прогресс' }).click();
  await heading(page, /^1 из \d+ тренировок/);
  await heading(page, 'Подходы за 7 дней');
  expect(errors).toEqual([]);
});

test('тренировка переживает перезагрузку, таймер идёт по часам', async ({ page }) => {
  await page.clock.install();
  await seed(page, history({ count: 1 }));
  await page.goto('./');
  await click(page, /Начать тренировку|Потренироваться/);
  await click(page, 'Подход 1 готов');
  await expect(page.getByRole('timer')).toHaveText('2:00');
  await page.clock.fastForward(65_000);
  await expect(page.getByRole('timer')).toHaveText('0:55');
  await page.reload();
  await expect(page.getByRole('timer')).toHaveText(/0:5\d/);
  await page.clock.fastForward(60_000);
  await heading(page, 'Пора');
  await page.getByRole('button', { name: '0', exact: true }).click();
  await expect(page.getByText('Это предел. В следующем подходе возьмём легче.')).toBeVisible();
  await click(page, 'К следующему подходу');
  await expect(page.getByRole('button', { name: 'Подход 1 сделан. Исправить' })).toBeVisible();
});

test('замена, боль и отмена', async ({ page }) => {
  await seed(page, history({ count: 1 }));
  await page.goto('./#/');
  await click(page, /Начать тренировку|Потренироваться/);
  await heading(page, 'Жим ногами');
  await click(page, 'Занято');
  await page.getByRole('dialog').getByRole('button', { name: 'Гоблет-присед' }).click();
  await heading(page, 'Гоблет-присед');
  await click(page, 'Больно');
  await expect(page.getByText('вызывай скорую, 103 или 112')).toBeVisible();
  await click(page, 'Пропустить упражнение');
  await heading(page, 'Жим гантелей на наклонной скамье');
  await click(page, 'Закрыть тренировку');
  await click(page, 'Отменить тренировку');
  await heading(page, /Сегодня|начинать/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('newlife')!).workouts.length)).toBe(1);
});

test('поставить на телефон можно до знакомства, шаги зависят от телефона', async ({ browser, baseURL }) => {
  for (const [userAgent, step] of [['Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)', 'Нажми «Поделиться»'], ['Mozilla/5.0 (Linux; Android 15)', 'Выбери «Установить приложение»']]) {
    const c = await browser.newContext({ userAgent, baseURL, viewport: { width: 320, height: 640 } });
    const p = await c.newPage();
    await p.goto('./');
    await p.getByRole('link', { name: 'Установить' }).click();
    await expect(p.getByText(step)).toBeVisible();
    await noOverflow(p, step);
    await c.close();
  }
});

test('замену можно оставить до конца программы', async ({ page }) => {
  await seed(page, history({ count: 1 }));
  await page.goto('./#/');
  await click(page, /Начать тренировку|Потренироваться/);
  await click(page, 'Занято');
  await page.getByRole('checkbox', { name: 'Оставить замену до конца программы' }).check();
  await page.getByRole('dialog').getByRole('button', { name: 'Гоблет-присед' }).click();
  await heading(page, 'Гоблет-присед');
  await click(page, 'Закрыть тренировку');
  await click(page, 'Отменить тренировку');
  await click(page, /Начать тренировку|Потренироваться/);
  await heading(page, 'Гоблет-присед');
  await click(page, 'Занято');
  await page.getByRole('checkbox').check();
  await page.getByRole('dialog').getByRole('button', { name: 'Жим ногами' }).click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('newlife')!).plan.variants)).toEqual({});
});

test('подросток: согласие, только начальные программы, скрытые карточки', async ({ page }) => {
  await page.goto('./');
  await click(page, 'Начать');
  await click(page, 'От 14 до 17');
  const allow = page.getByRole('button', { name: 'Разрешаю' });
  await expect(allow).toBeDisabled();
  await page.getByRole('checkbox').check();
  const [a, b] = (await page.locator('.field').innerText()).match(/\d+/g)!.map(Number);
  await page.locator('.field input').fill(String(a * b));
  await allow.click();
  await click(page, /^Тренировки/);
  await heading(page, 'Чего хочешь добиться?');
  await expect(page.getByRole('button', { name: /Похудеть|Подтянуть/ })).toHaveCount(0);
  await expect(page.getByText('До 18 лет программа начальная у всех')).toBeVisible();
  await click(page, /Здоровье и тонус/);
  await expect(page.getByLabel('Вес, кг', { exact: true })).toHaveCount(0);
  const age = page.getByLabel('Возраст, лет', { exact: true });
  await age.fill('19');
  await age.blur();
  await expect(page.getByText('Ты выбрал другой возраст')).toBeVisible();
  await age.fill('15');
  await age.blur();
  await click(page, 'Дальше');
  await click(page, 'Ничего из этого');
  await click(page, 'Ничего');
  await click(page, 'Дальше');
  await click(page, /^В зале/);
  await expect(page.getByRole('button', { name: 'Дальше' })).toBeDisabled();
  await page.getByRole('checkbox').check();
  await click(page, 'Дальше');
  await expect(page.getByRole('button', { name: 'Штанга и блины' })).toHaveCount(0);
  await click(page, 'Обычный зал: отметить всё');
  await click(page, 'Дальше');
  await page.getByLabel('Самая тяжёлая гантель или гиря, кг', { exact: true }).fill('20');
  await page.getByRole('heading').first().click();
  await click(page, 'Дальше');
  await click(page, 'Пропустить');
  await rest(page);
  await click(page, 'Пока только тело');
  await click(page, 'Подобрать программу');
  await heading(page, 'Твоя программа');
  await expect(page.getByText('Своя программа')).toHaveCount(0);
  await page.locator('.pick-top').click();
  await click(page, 'Начать программу');
  await click(page, /Начать тренировку|Потренироваться/);
  await ready(page);
  for (const i of (await saved(page)).active.workout.items) {
    expect(i.sets.length).toBeLessThanOrEqual(2);
    expect(i.rx.reserve[0]).toBeGreaterThanOrEqual(3);
  }
  for (const [r, t] of [['own', 'До 18 лет открыты только начальные программы.'], ['goals', 'До 18 лет цели на рекорд закрыты'], ['card/weight-loss', 'Эта карточка недоступна.'], ['ask/fatloss', 'Этот ответ недоступен.']]) {
    await page.goto(`./#/${r}`);
    await expect(page.getByText(t)).toBeVisible();
  }
  await page.goto('./#/sphere/Тело');
  await heading(page, 'Тело');
  await expect(page.getByText('Тяжёлые тренировки')).toHaveCount(0);
  await page.goto('./#/know');
  await expect(page.getByText('Стресс')).toBeVisible();
  await expect(page.getByText('Отношения')).toHaveCount(0);
});

test('младше 14 без взрослого: программы нет', async ({ page }) => {
  await page.goto('./');
  await click(page, 'Начать');
  await click(page, 'Меньше 14');
  await click(page, 'Без программы, только знания');
  await click(page, 'Готово');
  await heading(page, 'Двигайся сегодня');
  await page.goto('./#/workout');
  await heading(page, 'Двигайся сегодня');
});

test('болезнь без разрешения врача закрывает программу, с разрешением даёт щадящую; сама болезнь не сохраняется', async ({ browser }) => {
  for (const allowed of [false, true]) {
    const page = await browser.newPage();
    await quiz(page, { health: ['Диабет', 'Грыжа с симптомами'], allowed });
    await click(page, allowed ? 'Подобрать программу' : 'Готово');
    await heading(page, allowed ? 'Твоя программа' : 'Сначала к врачу');
    const s = await saved(page);
    expect(JSON.stringify(s)).not.toMatch(/hernia|Диабет|Грыжа/);
    if (!allowed) expect(s).toMatchObject({ plan: null, brain: null, profile: { access: 'health' } });
    // Щадящий режим один на всех: по нему не узнать, что именно отметил человек.
    else expect(s.brain.client.profile).toMatchObject({ health_flags: ['chest_pain', 'diabetes', 'heart', 'pressure', 'surgery'], limitations: ['lower_back'] });
    expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toMatch(/hernia|diabetes|Диабет/);
    await page.close();
  }
});

test('возвращение: короткая через 9 дней, первая неделя через 40', async ({ browser }) => {
  for (const [ago, text, base] of [[9, 'короткую тренировку', 0], [40, 'Начнём с первой недели', 5]] as const) {
    const page = await browser.newPage();
    await seed(page, history({ count: 5, ago }));
    await page.goto('http://localhost:4173/');
    await heading(page, 'С возвращением');
    await expect(page.getByText(text)).toBeVisible();
    await click(page, 'Начать тренировку');
    const s = await page.evaluate(() => JSON.parse(localStorage.getItem('newlife')!));
    expect(s.plan.weekBase).toBe(base);
    expect(s.active.workout.items.length).toBe(ago === 9 ? 2 : 6);
    await page.close();
  }
});

test('работает без интернета после первого открытия', async ({ page, context }) => {
  await seed(page, history({ count: 3 }));
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await click(page, /Начать тренировку|Потренироваться/);
  await click(page, 'Подход 1 готов');
  await expect(page.getByRole('timer')).toBeVisible();
  await page.goto('./#/progress');
  await expect.poll(() => page.locator('.stage .person').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
});

test('копия: сохранить, удалить, вернуть; чужой файл отклонить', async ({ page }) => {
  // Заполняем всё, что умеет хранить приложение: копия должна вернуть каждое поле.
  await seed(page, {
    ...history({ count: 3, look: { color: 'ice', mode: 'light', figure: 'female' } }), focus: ['Деньги', 'Стресс'], notes: { 'leg-press': 'сиденье на 4' },
    body: [{ day: '2026-12-20', kg: 71.5 }], cushion: { goal: 1000000, have: 200000, save: 50000 }, installHintHidden: true,
    practices: [{ card: 'money-track', days: ['2026-12-20', '2026-12-21'], active: true }],
  });
  await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: undefined }); });
  await page.goto('./#/settings/data');
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('newlife')!));
  const wait = page.waitForEvent('download');
  await click(page, 'Сохранить копию');
  const path = await (await wait).path();
  await click(page, 'Удалить все данные');
  await page.getByRole('dialog').getByRole('button', { name: 'Удалить' }).click();
  await click(page, 'У меня есть копия');
  await page.getByTestId('import').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
  await expect(page.getByText('не похож на копию')).toBeVisible();
  await page.getByTestId('import').setInputFiles(path);
  await heading(page, /Сегодня|возвращением/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('newlife')!).workouts.length)).toBe(3);
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('newlife')!));
  expect({ ...after, backupAt: 0 }).toEqual({ ...before, backupAt: 0 });
});

test('дело из карточки: взять, отметить, увидеть в прогрессе; удалить тренировку', async ({ page }) => {
  await seed(page, history({ count: 3 }));
  await page.goto('./#/card/phone-before-bed');
  await click(page, 'Делать каждый день');
  await expect(page.getByRole('button', { name: 'В плане. Убрать' })).toBeVisible();
  await page.goto('./#/');
  const tick = page.getByRole('checkbox', { name: 'Телефон перед сном' });
  await tick.click();
  await expect(tick).toBeChecked();
  await page.goto('./#/progress/spheres');
  const body = page.getByRole('button', { name: /^Тело: / });
  const before = Number((await body.getAttribute('aria-label'))!.split(': ')[1]);
  await page.goto('./#/');
  await tick.click();
  await page.goto('./#/progress/spheres');
  await expect(body).toHaveAttribute('aria-label', `Тело: ${before - 1}`);
  await page.goto('./#/progress');
  await page.locator('.trend').first().click();
  await expect(page.getByRole('dialog').locator('.hist-rows p')).not.toHaveCount(0);
  await click(page, 'Закрыть');
  await page.locator('.hist summary').first().click();
  await click(page, 'Удалить');
  await page.getByRole('button', { name: 'Удалить', exact: true }).click();
  await heading(page, '2 из 12 тренировок');
});

const ROUTES = ['', 'progress', 'know', 'know/Тело/Питание', 'sphere/Тело', 'card/bench-press', 'card/missed-week', 'sphere/Деньги', 'sphere/Характер и смысл', 'know/Тело/Привычки', 'card/emo-crisis', 'card/couple-control', 'card/social-bullying', 'card/couple-consent', 'card/money-pyramid', 'start/spheres', 'progress/spheres', 'tool/breath', 'tool/cushion', 'tool/timer/emo-write', 'tool/timer/stress-nature', 'card/study-space', 'card/stress-breath', 'settings', 'settings/plan', 'settings/look', 'settings/install', 'settings/data', 'settings/privacy', 'settings/rules', 'start/age', 'workout'];
const BAZA = ['', 'progress', 'programs', 'programs/pick', 'programs/mod_full3', 'own', 'goals', 'exercises', 'ask', 'ask/plateau', 'settings', 'settings/plan', 'settings/about', 'card/bench-press', 'answers', 'answers/place', 'answers/limitations', 'answers/schedule', 'answers/restart', 'hurts', 'peak', 'settings/privacy', 'settings/rules', 'check', 'workout'];
// Последние два прохода: крупный шрифт, выбранный в настройках телефона (обычный 16).
for (const [width, color, mode, font] of [[320, 'lime', 'dark', 16], [320, 'fire', 'light', 16], [320, 'ice', 'dark', 16], [375, 'lime', 'dark', 16], [375, 'fire', 'light', 16], [375, 'ice', 'dark', 16], [320, 'ice', 'light', 20], [375, 'lime', 'light', 24]] as const) {
  test(`ничего не вылезает: ${width}px, ${color}, ${mode}, шрифт ${font}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    // Без анимаций снимки экранов не ловят середину перехода.
    if (process.env.SHOTS) await page.emulateMedia({ reducedMotion: 'reduce' });
    if (font !== 16) await (await page.context().newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: font, fixed: font } });
    const s = history({ programId: 'gym-adv-5', days: [0, 1, 2, 4, 5], count: 22, gap: 1, ago: 1, look: { color, mode } });
    await seed(page, s);
    for (const r of ROUTES) {
      await page.goto('./#/');
      if (r === 'workout') await click(page, /Начать тренировку|Потренироваться/);
      else await page.goto(`./#/${r}`);
      await expect(page.locator('main')).toBeVisible();
      await noOverflow(page, r);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${width}-${color}-${font}-${r.replaceAll('/', '_') || 'today'}.png`, fullPage: true });
      if (r === 'workout') {
        await click(page, /Подход 1 готов/);
        await noOverflow(page, 'отдых');
        if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${width}-${color}-${font}-rest.png` });
      }
    }
  });
}

for (const [width, color, mode, font] of [[320, 'lime', 'dark', 16], [375, 'fire', 'light', 16], [375, 'ice', 'dark', 16], [320, 'ice', 'light', 20], [375, 'lime', 'light', 24]] as const) {
  test(`новая база, ничего не вылезает: ${width}px, ${color}, ${mode}, шрифт ${font}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    // Фото на карточке плавно уменьшается: без этого замер попадает в середину движения.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    if (font !== 16) await (await page.context().newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: font, fixed: font } });
    await seed(page, bazaHistory({ count: 6, look: { color, mode }, answers: { targets: { bench: { w: 130, r: 1 } } } }));
    const shot = async (r: string) => {
      await noOverflow(page, r);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/baza-${width}-${color}-${font}-${r.replaceAll('/', '_') || 'today'}.png`, fullPage: true });
    };
    for (const r of BAZA) {
      if (r === 'workout') { await page.goto('./#/check'); await ready(page); } else await page.goto(`./#/${r}`);
      await expect(page.locator('main')).toBeVisible();
      await shot(r);
    }
    await click(page, 'Больно');
    await shot('боль');
    await click(page, 'Слегка, не мешает');
    await click(page, /Подход 1 готов/);
    await click(page, /К следующему|Дальше/);
    await click(page, 'Закрыть тренировку');
    await shot('выход');
    await click(page, 'Закончить и засчитать');
    await shot('report');
    await click(page, 'Остальное сделал по плану');
    await page.getByRole('button', { name: /^Уточнить/ }).first().click();
    await shot('report-open');
    await click(page, 'Отметить боль');
    await click(page, 'Колено');
    await shot('боль-место');
    await click(page, 'Мешает делать');
    await click(page, 'Закончить и посчитать');
    await page.waitForURL(/done/);
    await shot('done');
    await page.goto('./#/hurts');
    await shot('hurts-knee');
  });
}

test('кнопка «Начать тренировку» видна без прокрутки на маленьких телефонах', async ({ page }) => {
  await seed(page, history({ programId: 'gym-adv-5', days: [0, 1, 2, 4, 5], count: 22, gap: 1, ago: 1, look: { color: 'lime', mode: 'dark' } }));
  for (const [width, height] of [[320, 568], [320, 720], [360, 640], [375, 667], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto('./#/');
    const button = (await page.getByRole('button', { name: /Начать тренировку|Потренироваться/ }).boundingBox())!;
    const tabs = (await page.locator('nav').boundingBox())!;
    expect.soft(button.y + button.height, `${width}×${height}`).toBeLessThanOrEqual(tabs.y);
  }
});

test('сферы: выбор на старте, дело дня, помощь в беде', async ({ page }) => {
  await adult(page, { sphere: 'Деньги' });
  await page.goto('./#/know');
  await expect(page.locator('a.sphere-tile .tile-check')).toHaveCount(1);
  await page.getByRole('searchbox').fill('не хочу жить');
  await page.locator('.rows > *').first().click();
  await heading(page, 'Мысли о том, чтобы не жить');
  await expect(page.locator('.calls a[href="tel:112"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Делать каждый день' })).toHaveCount(0);
  await page.goto('./#/card/money-track');
  await click(page, 'Почему так');
  await click(page, 'Что сделать');
  await click(page, 'Сделано');
  await heading(page, 'Луч «Деньги» стал длиннее');
  await click(page, 'Делать каждый день');
  await page.getByRole('link', { name: 'Посмотреть лучи' }).click();
  await expect(page.getByRole('button', { name: 'Деньги: 1' })).toBeVisible();
  await page.goto('./#/');
  const deed = page.getByRole('checkbox', { name: 'Сделано: Куда уходят деньги' });
  await expect(deed).toBeChecked();
  await deed.click();
  await expect(deed).not.toBeChecked();
});

test('дыхание идёт по кругу, запас считается и сохраняется', async ({ page }) => {
  await adult(page);
  await page.goto('./#/tool/breath');
  await click(page, /Начать/);
  await expect(page.getByText('Выдох', { exact: true })).toBeVisible({ timeout: 8000 });
  await click(page, 'Пауза');
  await page.goto('./#/tool/cushion');
  const have = page.getByLabel('Уже отложено, сум', { exact: true });
  await have.fill('500000');
  await have.blur();
  await expect(page.getByText('50%')).toBeVisible();
  await expect(page.getByText('Ещё 3 месяца')).toBeVisible();
  await page.reload();
  await expect(page.getByText('50%')).toBeVisible();
});

test('пометка, блины, забытая тренировка и вес тела', async ({ page }) => {
  await seed(page, history({ programId: 'gym-heavy-3', count: 3, profile: { level: 'продвинутый' } }));
  await page.goto('./#/');
  await click(page, /Начать тренировку|Потренироваться/);
  await expect(page.locator('.plates')).toBeVisible();
  await click(page, 'Добавить пометку');
  await page.getByRole('textbox', { name: 'Твоя пометка' }).fill('Стойка на 7');
  await page.getByRole('heading').first().click();
  await expect(page.getByRole('button', { name: /Стойка на 7/ })).toBeVisible();
  await click(page, /Подход 1 готов/);
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('newlife')!);
    const old = Date.now() - 86_400_000;
    s.active.workout.startedAt = old;
    for (const i of s.active.workout.items) for (const x of i.sets) if (x.done) x.at = old + 600_000;
    s.active.rest = null;
    localStorage.setItem('newlife', JSON.stringify(s));
  });
  await page.goto('./#/');
  await page.reload();
  await heading(page, 'Тренировка не закрыта');
  await click(page, 'Закончить и засчитать');
  await expect(page.getByText(/1 подход за 10 минут/)).toBeVisible();
  await page.goto('./#/progress');
  await click(page, 'Записать вес');
  const kg = page.getByLabel('Вес тела, кг', { exact: true });
  await kg.fill('72,5');
  await kg.press('Enter');
  await expect(page.getByText('72,5')).toBeVisible();
});

test('до 18 лет вес тела не спрашиваем', async ({ page }) => {
  await seed(page, history({ count: 2, profile: { age: '14-17', level: 'новичок' } }));
  await page.goto('./#/progress');
  await heading(page, 'Мой прогресс');
  await expect(page.getByText('Вес тела')).toHaveCount(0);
});

test('картинкой с итогом можно поделиться', async ({ page }) => {
  await seed(page, history({ count: 6 }));
  await page.goto('./#/');
  await page.evaluate(() => { Object.defineProperty(navigator, 'canShare', { value: undefined }); });
  const id = await page.evaluate(() => JSON.parse(localStorage.getItem('newlife')!).workouts.at(-1).id as string);
  await page.evaluate((x) => { location.hash = `/done/${x}`; }, id);
  const file = page.waitForEvent('download');
  await click(page, 'Поделиться картинкой');
  const path = await (await file).path();
  expect((await import('node:fs')).statSync(path).size).toBeGreaterThan(20_000);
  if (process.env.SHOTS) (await import('node:fs')).copyFileSync(path, `${process.env.SHOTS}/share.png`);
});

test('максимум из анкеты сразу даёт рабочий вес в жиме', async ({ page }) => {
  await quiz(page, { bench: ['120', '1'] });
  await click(page, 'Подобрать программу');
  await page.goto('./#/programs/mod_full3');
  await expect(page.locator('main')).toBeVisible();
  const s = await saved(page);
  expect(s.brain.client.profile.known.bench).toEqual({ w: 120, r: 1 });
});

test('новая база: боль, замена на сегодня и до конца, удалить без записи, перезагрузка', async ({ page }) => {
  await seed(page, bazaHistory({ count: 3 }));
  await page.goto('./#/check');
  await ready(page);
  const first = (await saved(page)).active.workout.items[0].card;
  await click(page, /Подход 1 готов/);
  await page.getByRole('dialog').getByRole('button', { name: '2', exact: true }).click();
  await click(page, 'К следующему подходу');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Подход 1 сделан. Исправить' })).toBeVisible();
  await click(page, 'Больно');
  await click(page, 'Боль резкая или сильная: дальше');
  expect((await saved(page)).active.workout.items[0]).toMatchObject({ card: first, pain: 8, skipped: true });
  await click(page, 'Занято');
  const title = await page.getByRole('dialog').locator('.row-link span:nth-child(2)').first().innerText();
  await page.getByRole('dialog').locator('.row-link').first().click();
  await heading(page, title);
  expect((await saved(page)).active.swaps).toHaveLength(1);
  await click(page, 'Закрыть тренировку');
  await click(page, 'Удалить без записи');
  const s = await saved(page);
  expect(s.active).toBeNull();
  expect(s.workouts).toHaveLength(3);
});

test('плохой день: перенос вместо тренировки, тревожный признак ведёт к скорой', async ({ page }) => {
  await seed(page, bazaHistory({ count: 2 }));
  await page.goto('./#/check');
  await click(page, 'Болею, температура');
  await click(page, 'Дальше');
  await heading(page, 'Лучше перенести');
  await click(page, 'Перенести на 3 дня');
  await heading(page, 'Сегодня отдых');
  await page.goto('./#/check');
  await click(page, 'Боль в груди, обморок, одышка');
  await click(page, 'Дальше');
  await heading(page, 'Сегодня не тренируйся');
  await expect(page.locator('.calls a[href="tel:103"]')).toBeVisible();
  await expect(page.getByRole('button', { name: /К тренировке|пойду/ })).toHaveCount(0);
});

test('без разрешения врача и до 14 лет программы закрыты, согласие не обойти ссылкой', async ({ page }) => {
  const s = bazaHistory({ count: 2 });
  await seed(page, { ...s, profile: { ...s.profile!, access: 'health' } });
  for (const r of ['check', 'programs/pick', 'programs/full3', 'own', 'goals']) { await page.goto(`./#/${r}`); await heading(page, 'Сначала к врачу'); }
  await page.goto('./#/');
  await heading(page, 'Сначала к врачу');
  await page.evaluate(() => { const x = JSON.parse(localStorage.getItem('newlife')!); x.profile = { ...x.profile, age: 'u14', access: 'program' }; localStorage.setItem('newlife', JSON.stringify(x)); });
  await page.reload();
  for (const r of ['check', 'programs/full3', 'own']) { await page.goto(`./#/${r}`); await heading(page, 'Эти программы с 14 лет'); }
  await page.goto('./#/programs');
  await expect(page.getByText('Подходит', { exact: true })).toHaveCount(0);
  for (const [age, to] of [['От 14 до 17', 'goal'], ['Меньше 14', 'spheres']]) {
    await page.goto('./#/start/age');
    await click(page, age);
    await page.goto(`./#/start/${to}`);
    await heading(page, /согласие родителей|Позови взрослого/);
  }
});

test('на слова о беде сразу видна помощь и звонок', async ({ page }) => {
  await seed(page, bazaHistory({ count: 1 }));
  await page.goto('./#/know');
  const box = page.getByRole('searchbox');
  const call = page.locator('.calls a[href="tel:103"]');
  await box.fill('хочу покончить с собой');
  await expect(call).toBeVisible();
  await expect(page.locator('.card.rows .row-link').first()).toContainText('Мысли о том, чтобы не жить');
  await noOverflow(page, 'помощь в поиске');
  await box.fill('боль в груди');
  await expect(call).toBeVisible();
  await box.fill('сон');
  await expect(call).toHaveCount(0);
  await page.goto('./#/ask');
  // Поле поиска есть и на прежнем экране: ждём новый, иначе слова уйдут в старое поле.
  await heading(page, 'Вопросы и ответы');
  for (const q of ['не могу дышать', 'онемела рука', 'убью себя']) { await page.getByRole('searchbox').fill(q); await expect(call).toBeVisible(); }
});

test('жалоба на грудь после тренировки ведёт к скорой', async ({ page }) => {
  await seed(page, bazaHistory({ count: 2 }));
  await page.goto('./#/check');
  await ready(page);
  await page.getByRole('button', { name: /Подход 1 готов/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: '3', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'К следующему подходу' }).click();
  await click(page, 'Закрыть тренировку');
  await click(page, 'Закончить и засчитать');
  await click(page, 'Отметить боль');
  const box = page.getByRole('dialog');
  await expect(box.locator('a[href="tel:103"]')).toBeVisible();
  await box.locator('.check').click();
  await click(page, 'Понятно');
  await page.waitForURL(/done/);
  await expect(page.locator('.calls a[href="tel:112"]')).toBeVisible();
  await noOverflow(page, 'итог с предупреждением');
});

test('хаммеры и кроссоверы в своей программе', async ({ page }) => {
  await seed(page, bazaHistory({ count: 2 }));
  await page.goto('./#/own');
  for (const [n, q, name] of [[0, 'хамер жим лежа', 'Жим лёжа в хаммере'], [1, 'хаммер нижняя', 'Нижняя тяга в хаммере'], [1, 'кроссовер снизу', 'Сведение рук снизу вверх в кроссовере']] as const) {
    await page.getByRole('button', { name: 'Добавить упражнение' }).nth(n).click();
    const box = page.getByRole('dialog');
    if (!n) await box.getByRole('button', { name: 'Хаммеры' }).click();
    await page.getByRole('searchbox').fill(q);
    await box.locator('.row-link').filter({ hasText: name }).click();
    const kg = page.getByRole('textbox', { name: 'Вес, кг' });
    await kg.fill('40');
    await kg.blur();
    await box.getByRole('button', { name: 'Готово' }).click();
  }
  await click(page, 'Начать свою программу');
  await page.goto('./#/check');
  await ready(page);
  await heading(page, 'Жим лёжа в хаммере');
  await page.reload();
  await heading(page, 'Жим лёжа в хаммере');
});

test('своя программа и цель', async ({ page }) => {
  await seed(page, bazaHistory({ count: 2 }));
  await page.goto('./#/own');
  for (const q of ['жим штанги лежа', 'присед со штангой']) {
    await page.getByRole('button', { name: 'Добавить упражнение' }).nth(q.startsWith('жим') ? 0 : 1).click();
    await page.getByRole('searchbox').fill(q);
    await page.getByRole('dialog').locator('.row-link').first().click();
    const kg = page.getByRole('textbox', { name: 'Вес, кг' });
    await kg.fill('60');
    await kg.blur();
    await page.getByRole('dialog').getByRole('button', { name: 'Готово' }).click();
  }
  await expect(page.getByText('Нет ни одной тяги')).toBeVisible();
  await click(page, 'Начать свою программу');
  await heading(page, 'День 1');
  await page.goto('./#/goals');
  await click(page, 'Добавить цель');
  await page.getByRole('dialog').getByRole('button', { name: 'Жим лёжа', exact: true }).click();
  for (const [l, v] of [['Вес, кг', '130'], ['Повторы', '1']]) { const e = page.getByLabel(l, { exact: true }); await e.fill(v); await e.blur(); }
  await click(page, 'Сохранить');
  await expect(page.getByText('Цель: 130 кг × 1')).toBeVisible();
  await page.goto('./#/progress');
  await expect(page.getByText('Твои цели')).toBeVisible();
  await page.goto('./#/check');
  await ready(page);
  await heading(page, 'Жим штанги лёжа');
  await expect(page.getByRole('textbox', { name: 'Вес с грифом, кг' })).toHaveValue('60');
});

test('кто начал старую программу: доводит тренировку, переходит на новую базу, записи целы', async ({ page }) => {
  const old = JSON.parse(JSON.stringify(history({ count: 4 })));
  delete old.brain; // так записи выглядели до новой базы
  await seed(page, old);
  await page.goto('./');
  await click(page, /Начать тренировку|Потренироваться/);
  await click(page, /Подход 1 готов/);
  await page.reload();
  await page.goto('./#/start/age');
  await heading(page, 'Сначала закончи тренировку');
  await click(page, 'К тренировке');
  await click(page, /К следующему/);
  await click(page, 'Закрыть тренировку');
  await click(page, 'Закончить и засчитать');
  await click(page, 'Готово');
  expect((await saved(page)).workouts).toHaveLength(5);
  await page.goto('./#/');
  await expect(page.getByText('67 программ и 372 упражнения')).toBeVisible();
  await page.goto('./#/programs');
  await expect(page.locator('.prog')).toHaveCount(67);
});

test('дни меняются в настройках, программа перестраивается', async ({ page }) => {
  await seed(page, bazaHistory({ count: 2 }));
  await page.goto('./#/settings/plan');
  for (const d of ['Пн', 'Ср', 'Пт', 'Вс']) await page.getByRole('button', { name: d, exact: true }).click();
  await click(page, 'Сохранить');
  await heading(page, 'Настройки');
  const s = await saved(page);
  expect(s.plan.days.every((d: number) => [1, 3, 5].includes(d))).toBe(true);
  expect(s.workouts).toHaveLength(2);
});

test('таймер из карточки доходит до конца и засчитывает дело', async ({ page }) => {
  await page.clock.install();
  await seed(page, { ...history({ count: 2 }), focus: ['Карьера'] });
  await page.goto('./#/tool/timer/career-practice');
  await click(page, 'Начать, 30 минут');
  await page.clock.fastForward('10:00');
  await expect(page.getByRole('timer')).toHaveText('20:00');
  await page.clock.fastForward('20:01');
  await heading(page, 'Готово, дело засчитано');
  await page.goto('./#/progress/spheres');
  await expect(page.getByRole('button', { name: 'Карьера: 1' })).toBeVisible();
});

test('после урока открывается луч той же сферы', async ({ page }) => {
  await seed(page, history({ count: 3 }));
  await page.goto('./#/card/money-track');
  for (const b of ['Почему так', 'Что сделать', 'Сделано']) await click(page, b);
  await page.getByRole('link', { name: 'Посмотреть лучи' }).click();
  await expect(page.getByRole('button', { name: 'Деньги: 1' })).toHaveAttribute('aria-pressed', 'true');
});

test('опечатка в весе: спрашиваем, прежний вес видно, исправить можно и после', async ({ page }) => {
  await seed(page, bazaHistory({ count: 4 }));
  await page.goto('./#/progress');
  await page.locator('details.hist').first().locator('summary').click();
  await click(page, 'Исправить подходы');
  await expect(page).toHaveURL(/workout/);
  await page.locator('.sets button').first().click();
  const kg = page.locator('.steppers .num-input').first();
  await kg.fill('900');
  await kg.blur();
  await click(page, 'Подход 1 готов');
  await heading(page, /Точно 900 кг\? Обычно около/);
  await page.getByRole('dialog').getByRole('button', { name: 'Исправить' }).click();
  await kg.fill('99999');
  await kg.blur();
  await expect(kg).toHaveValue('999');
});

test('«Назад» возвращает туда, откуда пришли; каталог помнит поиск', async ({ page }) => {
  await seed(page, bazaHistory({ count: 4 }));
  await page.goto('./#/');
  await page.locator('.deed-link').first().click();
  await click(page, /Закрыть|Назад/);
  await expect(page).toHaveURL(/#\/$/);
  await page.goto('./#/settings');
  await page.getByRole('link', { name: /Мои ответы/ }).click();
  await click(page, 'Назад');
  await heading(page, 'Настройки');
  await page.goto('./#/exercises');
  await page.getByRole('searchbox').fill('беговая дорожка');
  await page.locator('.rows .row-link').first().click();
  await click(page, 'Назад');
  await expect(page.getByRole('searchbox')).toHaveValue('беговая дорожка');
  await page.goto('./#/sphere/%E0%A4%A');
  await expect(page.getByRole('navigation', { name: 'Разделы' })).toBeVisible();
});

test('приложение оставили на ночь: утром новый день, отметка дела работает', async ({ page }) => {
  await page.clock.install({ time: new Date(2027, 0, 5, 23, 50) });
  await seed(page, { ...bazaHistory({ count: 0 }), practices: [{ card: 'stress-breath', since: 1, days: ['2027-01-05'], active: true }] });
  await page.goto('./#/');
  const tick = page.getByRole('checkbox').first();
  await expect(tick).toHaveAttribute('aria-checked', 'true');
  await page.clock.runFor('00:15:00');
  await expect(tick).toHaveAttribute('aria-checked', 'false');
  await tick.click();
  await expect(tick).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('listitem', { name: /6 января/ })).toHaveClass(/now/);
});

test('удаление стирает и черновики, помощь открыта до вопросов', async ({ page }) => {
  await seed(page, bazaHistory({ count: 1 }));
  await page.goto('./#/own');
  await page.getByLabel('Название', { exact: true }).fill('Черновик');
  await page.goto('./#/settings/data');
  await click(page, 'Удалить все данные');
  await page.getByRole('dialog').getByRole('button', { name: 'Удалить' }).click();
  await heading(page, /Стань сильнее/);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  await page.getByRole('link', { name: 'Мне плохо' }).click();
  await heading(page, 'Мысли о том, чтобы не жить');
  await expect(page.locator('.calls a')).toHaveCount(2);
});

const peakState = () => {
  const s = bazaHistory({ count: 6 });
  const day = new Date(Date.now() + 16 * 86_400_000).toLocaleDateString('sv');
  return { ...s, ...startPrep(s, day, [{ ex: 'squat', kg: 140, reps: 1, ago: 1, goal: 150 }, { ex: 'bench', kg: 100, reps: 1, ago: 1, goal: null }, { ex: 'deadlift', kg: 160, reps: 1, ago: 1, goal: null }], Date.now()) };
};
for (const [width, color, mode, font] of [[320, 'lime', 'dark', 16], [375, 'fire', 'light', 24]] as const)
  test(`подготовка к рекорду, ничего не вылезает: ${width}px, ${color}, шрифт ${font}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    if (font !== 16) await (await page.context().newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: font, fixed: font } });
    await seed(page, { ...peakState(), look: { color, mode, figure: 'male' } });
    const shot = async (r: string) => { await noOverflow(page, r); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/peak-${width}-${r}.png`, fullPage: true }); };
    await page.goto('./#/');
    await shot('today');
    await page.goto('./#/peak');
    await shot('all');
    // Ближайшую тренировку можно сделать раньше срока, поэтому сегодня есть что записать.
    await page.goto('./#/');
    await click(page, 'Уже сделал. Записать всё разом');
    await click(page, 'Сделал всё по плану');
    await shot('report');
    await click(page, 'Слишком тяжело');
    await click(page, 'Закончить и посчитать');
    await page.waitForURL(/done/);
    await shot('done');
    await heading(page, 'Новый план до рекорда');
    await click(page, 'Готово');
    expect((await saved(page)).peak.last.workout).toBeTruthy();
  });

test('подготовка к рекорду: составить план и закончить раньше, веса целы', async ({ page }) => {
  await seed(page, bazaHistory({ count: 6 }));
  await page.goto('./#/goals');
  await page.locator('a[href="#/peak"]').click();
  await heading(page, 'Подготовка к рекорду');
  await page.getByLabel('День рекорда').fill(new Date(Date.now() + 20 * 86_400_000).toLocaleDateString('sv'));
  await page.getByRole('checkbox', { name: 'Жим штанги лёжа' }).check();
  for (const [l, v] of [['вес, кг', '100'], ['повторы', '1'], ['цель, кг', '102,5']]) { const e = page.getByLabel(new RegExp(`Жим штанги лёжа: ${l}`)); await e.fill(v); await e.blur(); }
  await click(page, 'Составить план');
  await heading(page, 'На что рассчитывать');
  expect((await saved(page)).peak.lifts).toHaveLength(1);
  await click(page, 'Закончить подготовку раньше');
  await page.getByRole('dialog').getByRole('button', { name: 'Закончить', exact: true }).click();
  const s = await saved(page);
  expect(s.peak).toBeNull();
  expect(s.workouts).toHaveLength(6);
  expect(s.plan).toBeTruthy();
});

test('отчёт таблицей: по плану, прочерк, другой вес, разные подходы, больное место', async ({ page }) => {
  await seed(page, bazaHistory({ count: 3 }));
  await page.goto('./#/');
  await click(page, /Записать всё разом|Запиши всё разом/);
  await heading(page, 'Как прошло?');
  const rows = page.locator('.log-item');
  const cell = (n: number, what: RegExp) => rows.nth(n).locator('.log-row').getByRole('textbox', { name: what });
  const items = async () => (await saved(page)).active.workout.items as { skipped: boolean; loaded: boolean; sets: { kg: number; reps: number; done: boolean }[] }[];
  // Сначала везде прочерк: ничего не засчитано, пока человек не сказал.
  await expect(cell(0, /: подходы/)).toHaveAttribute('placeholder', '—');
  await expect(page.getByRole('button', { name: 'Впиши хотя бы одно упражнение' })).toBeDisabled();
  // Прочерк, поставленный самим человеком, «остальное по плану» не перебивает.
  await rows.nth(1).getByRole('button', { name: /^По плану/ }).click();
  await rows.nth(1).getByRole('button', { name: /не делал/ }).click();
  await click(page, 'Остальное сделал по плану');
  let list = await items();
  expect(list[1].sets.some((x) => x.done)).toBe(false);
  expect(list.filter((_, n) => n !== 1).every((i) => i.sets.every((x) => x.done))).toBe(true);
  // Одна клетка меняет все подходы, число подходов добавляет такие же.
  const n = list.findIndex((i, k) => k !== 1 && i.loaded);
  for (const [what, v] of [[/: вес/, '30'], [/: повторы/, '9'], [/: подходы/, '4']] as const) { await cell(n, what).fill(v); await cell(n, what).blur(); }
  expect((await items())[n].sets.filter((x) => x.done).map((x) => [x.kg, x.reps])).toEqual(Array(4).fill([30, 9]));
  // Разные подходы правим по одному, в таблице они видны строкой.
  await rows.nth(n).getByRole('button', { name: /^Уточнить/ }).click();
  const last = rows.nth(n).getByRole('textbox', { name: /подход 4: повторы/ });
  await last.fill('6');
  await last.blur();
  await expect(rows.nth(n).locator('.log-mix')).toContainText('30\u00a0×\u00a06');
  list = await items();
  expect(list[n].sets.filter((x) => x.done).map((x) => x.reps)).toEqual([9, 9, 9, 6]);
  await click(page, 'Отметить боль');
  await click(page, 'Колено');
  await click(page, 'Боль резкая или сильная');
  await click(page, 'В самый раз');
  await click(page, 'Закончить и посчитать');
  if (await page.getByRole('heading', { name: 'Проверь числа' }).isVisible()) await click(page, 'Всё верно');
  await page.waitForURL(/done/);
  await heading(page, 'Бережём колено');
  await heading(page, 'Как пойдёт цикл');
  await expect(page.locator('.ahead .shift').first()).toBeVisible();
  const s = await saved(page);
  expect(s.workouts).toHaveLength(4);
  expect(s.hurts).toMatchObject([{ place: 'knee', kind: 'new' }]);
  // Прошло: место снято, ограничения в анкете больше нет.
  await page.goto('./#/hurts');
  await click(page, 'Прошло');
  await heading(page, 'Больные места');
  const t = await saved(page);
  expect(t.hurts).toEqual([]);
  expect(t.brain.client.profile.limitations).not.toContain('knee');
});

test('тревожный признак: звонки, новая тренировка закрыта до врача', async ({ page }) => {
  await seed(page, bazaHistory({ count: 3 }));
  await page.goto('./#/hurts');
  await click(page, 'Что-то болит');
  await click(page, 'Плечо');
  await page.getByRole('dialog').locator('.check').click();
  await expect(page.getByRole('dialog').locator('.calls a[href="tel:103"]')).toBeVisible();
  await click(page, 'Понятно');
  await page.goto('./#/check');
  await expect(page.getByRole('button', { name: 'К тренировке' })).toHaveCount(0);
  await expect(page.getByText(/врач/).first()).toBeVisible();
  await page.goto('./#/hurts');
  await click(page, 'Врач осмотрел и разрешил тренировки');
  await page.goto('./#/check');
  await heading(page, 'Как ты сегодня?');
});

test('мои ответы: поменять один, место тянет инвентарь, записи и веса целы', async ({ page }) => {
  await seed(page, bazaHistory({ count: 4 }));
  await page.goto('./#/settings');
  await page.getByRole('link', { name: /Мои ответы/ }).click();
  await heading(page, 'Мои ответы');
  const before = await saved(page);
  await page.locator('a[href="#/answers/goal"]').click();
  await click(page, /сильнее|Сила|силу/i);
  if (await page.getByRole('dialog').isVisible().catch(() => false)) await page.getByRole('dialog').getByRole('button', { name: 'Готово' }).click();
  else { await click(page, 'Готово'); }
  await heading(page, 'Мои ответы');
  let s = await saved(page);
  expect(s.brain.client.profile.goal).not.toBe(before.brain.client.profile.goal);
  expect(s.workouts).toEqual(before.workouts);
  await page.locator('a[href="#/answers/place"]').click();
  await click(page, /^Дома/);
  await click(page, 'Ничего, только своё тело');
  await click(page, 'Дальше');
  await expect(page.getByRole('dialog')).toBeVisible();
  s = await saved(page);
  expect(s.brain.client.profile.place).toBe('home');
  expect(s.workouts).toHaveLength(4);
});

test('анкета заново подставляет ответы; начать начисто оставляет историю или стирает всё', async ({ page }) => {
  await seed(page, bazaHistory({ count: 4 }));
  await page.goto('./#/answers');
  await click(page, 'Пройти анкету заново');
  await expect(page.getByRole('dialog')).toContainText('История тренировок');
  await page.getByRole('dialog').getByRole('button', { name: 'Начать' }).click();
  await page.waitForURL(/start\/age/);
  expect((await saved(page)).plan).toBeTruthy();
  await page.goto('./#/answers/restart');
  await click(page, 'Очистить ответы');
  await page.getByRole('dialog').getByRole('button', { name: 'Очистить' }).click();
  await page.waitForURL(/start\/age/);
  const s = await saved(page);
  expect([s.profile, s.plan, s.brain]).toEqual([null, null, null]);
  expect(s.workouts).toHaveLength(4);
});

test('стереть всё: приложение как в первый день', async ({ page }) => {
  await seed(page, bazaHistory({ count: 4 }));
  await page.goto('./#/answers/restart');
  await click(page, 'Стереть всё');
  await page.getByRole('dialog').getByRole('button', { name: 'Стереть' }).click();
  await expect(page.getByRole('button', { name: 'Начать', exact: true })).toBeVisible();
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('newlife') ?? '{"workouts":[]}'));
  expect(s.workouts).toEqual([]);
});

test('политика и правила: ссылки при входе, без слов о юристе', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'политику конфиденциальности' }).click();
  await heading(page, 'Политика конфиденциальности');
  await expect(page.locator('body')).not.toContainText(/юрист/i);
  await page.getByRole('link', { name: 'Правила использования' }).click();
  await heading(page, 'Правила использования');
  await expect(page.locator('body')).not.toContainText(/юрист/i);
});
