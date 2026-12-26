import { expect, test } from '@playwright/test';
import { history } from './fixture';
import { adult, click, heading, noOverflow, seed } from './helpers';

test('взрослый: знакомство, вся тренировка, финиш, прогресс', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await adult(page);
  await click(page, /Начать тренировку|Потренироваться сегодня/);
  await heading(page, 'Жим штанги лёжа');
  await page.getByRole('button', { name: 'Вес с грифом, кг: больше' }).click();
  await expect(page.getByRole('textbox', { name: 'Вес с грифом, кг' })).toHaveValue('40');
  let sets = 0;
  for (let i = 0; i < 60; i++) {
    if (await page.getByRole('heading', { name: /блин на штанге/ }).isVisible()) break;
    await click(page, /Подход \d готов/);
    sets++;
    const rir = page.getByRole('dialog').getByRole('button', { name: '2', exact: true });
    if (await rir.isVisible()) await rir.click();
    await page.getByRole('dialog').getByRole('button', { name: /К следующему|Дальше|Закончить/ }).click();
  }
  await heading(page, 'Первый блин на штанге');
  expect(sets).toBeGreaterThan(15);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('newlife')!));
  expect(saved.workouts).toHaveLength(1);
  expect(saved.active).toBeNull();
  expect(saved.workouts[0].items.flatMap((i: { sets: { done: boolean }[] }) => i.sets).filter((s: { done: boolean }) => s.done)).toHaveLength(sets);
  await click(page, 'Готово');
  await heading(page, 'На сегодня всё');
  await page.getByRole('link', { name: 'Прогресс' }).click();
  await heading(page, '1 из 32 тренировок');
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

test('подросток: согласие, только начальная программа, скрытые карточки', async ({ page }) => {
  await page.goto('./');
  await click(page, 'Начать');
  await click(page, 'От 14 до 17');
  const allow = page.getByRole('button', { name: 'Разрешаю' });
  await expect(allow).toBeDisabled();
  await page.getByRole('checkbox').check();
  const [a, b] = (await page.locator('.field').innerText()).match(/\d+/g)!.map(Number);
  await page.locator('.field input').fill(String(a * b));
  await allow.click();
  await expect(page.getByRole('button', { name: 'Похудеть' })).toHaveCount(0);
  await click(page, /Быть в форме/);
  await click(page, 'Пока только тело');
  await click(page, /В зале/);
  await expect(page.getByRole('button', { name: 'Дальше' })).toBeDisabled();
  await page.getByRole('checkbox').check();
  await click(page, 'Дальше');
  await click(page, 'Ничего из этого');
  await heading(page, 'Твоя программа');
  await expect(page.locator('.option')).toHaveCount(1);
  await click(page, 'Дальше');
  await click(page, 'Дальше');
  await click(page, 'Готово');
  await page.goto('./#/card/weight-loss');
  await expect(page.getByText('Эта карточка недоступна.')).toBeVisible();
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

test('ответ «да» о здоровье закрывает программу, сами ответы не сохраняются', async ({ page }) => {
  await page.goto('./');
  await click(page, 'Начать');
  await click(page, '18 или больше');
  await click(page, /Стать сильнее/);
  await click(page, 'Пока только тело');
  await click(page, /Дома/);
  for (const a of ['меньше 2', 'больше 8 месяцев назад', 'не умею']) await page.getByRole('button', { name: a, exact: true }).click();
  await click(page, 'Дальше');
  await page.getByText('Просил ли врач ограничить нагрузку?').click();
  await click(page, 'Дальше');
  await click(page, 'Пока только знания');
  await click(page, 'Готово');
  await heading(page, 'Сначала к врачу');
  const raw = await page.evaluate(() => localStorage.getItem('newlife')!);
  expect(raw).not.toContain('врач');
  expect(JSON.parse(raw)).toMatchObject({ plan: null, profile: { access: 'health' } });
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
  await click(page, 'Удалить, если записал по ошибке');
  await page.getByRole('button', { name: 'Удалить', exact: true }).click();
  await heading(page, '2 из 12 тренировок');
});

const ROUTES = ['', 'progress', 'know', 'know/Тело/Питание', 'sphere/Тело', 'card/bench-press', 'card/missed-week', 'sphere/Деньги', 'sphere/Характер и смысл', 'know/Тело/Привычки', 'card/emo-crisis', 'card/couple-control', 'card/social-bullying', 'card/couple-consent', 'card/money-pyramid', 'start/spheres', 'progress/spheres', 'tool/breath', 'tool/cushion', 'tool/timer/emo-write', 'tool/timer/stress-nature', 'card/study-space', 'card/stress-breath', 'settings', 'settings/plan', 'settings/look', 'settings/install', 'settings/data', 'settings/privacy', 'settings/rules', 'start/age', 'workout'];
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

test('веса без веса тела не теряются', async ({ page }) => {
  await page.goto('./');
  await click(page, 'Начать');
  await click(page, '18 или больше');
  await click(page, /Набрать мышцы/);
  await click(page, 'Пока только тело');
  await click(page, /В зале/);
  for (const a of ['больше 36', 'меньше месяца назад', 'уверенно, с мелкими ошибками']) await page.getByRole('button', { name: a, exact: true }).click();
  await click(page, 'Дальше');
  for (const [l, v] of [['Жим лёжа: вес, кг', '100'], ['Жим лёжа: повторы', '5']]) { const e = page.getByLabel(l, { exact: true }); await e.fill(v); await e.blur(); }
  await click(page, 'Дальше');
  await click(page, 'Ничего из этого');
  await click(page, 'Дальше');
  await click(page, 'Дальше');
  await click(page, 'Готово');
  await click(page, 'Начать тренировку');
  await heading(page, 'Жим штанги лёжа');
  expect(Number((await page.getByRole('textbox', { name: 'Вес с грифом, кг' }).inputValue()).replace(',', '.'))).toBeGreaterThan(70);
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
