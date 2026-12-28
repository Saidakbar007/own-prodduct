import { expect, test } from '@playwright/test';
import { bazaHistory, history } from './fixture';
import { click, heading, rest, seed } from './helpers';

const ROUTES = ['', 'progress', 'progress/spheres', 'know', 'sphere/Стресс', 'card/bench-press', 'tool/breath', 'tool/cushion', 'programs', 'exercises', 'goals', 'peak', 'answers', 'hurts', 'settings', 'settings/look', 'settings/data', 'settings/install', 'check', 'life', 'path/study', 'method/study-blank-page'];

test('страница берёт код и картинки только у себя, экраны при этом целы', async ({ page }) => {
  const bad: string[] = [];
  page.on('console', (m) => m.type() === 'error' && bad.push(m.text()));
  page.on('request', (r) => { if (!/^(http:\/\/localhost:4173|data:|blob:)/.test(r.url())) bad.push(r.url()); });
  await seed(page, bazaHistory({ count: 3 }));
  await page.goto('./');
  await page.evaluate(() => { document.addEventListener('securitypolicyviolation', (e) => console.error(`CSP ${e.violatedDirective} ${e.blockedURI}`)); });
  for (const r of ROUTES) { await page.evaluate((x) => { location.hash = `/${x}`; }, r); await page.locator('h1').first().waitFor(); }
  expect(await page.evaluate(() => navigator.serviceWorker.ready.then((x) => !!x.active))).toBe(true);
  expect(bad).toEqual([]);
  // Вставленный код не выполняется, а данные наружу не уходят.
  const got = await page.evaluate(async () => {
    const s = document.createElement('script');
    s.textContent = 'window.hacked = 1';
    document.body.append(s);
    const i = document.createElement('div');
    i.innerHTML = '<img src="x" onerror="window.hacked = 2">';
    document.body.append(i);
    const sent = await fetch('https://example.com/').then(() => true, () => false);
    await new Promise((r) => setTimeout(r, 200));
    return { hacked: (window as { hacked?: number }).hacked, sent };
  });
  expect(got).toEqual({ hacked: undefined, sent: false });
  expect(bad.filter((x) => x.startsWith('CSP')).length).toBeGreaterThanOrEqual(3);
});

test('возраст поменяли на подростка: взрослая программа не остаётся', async ({ page }) => {
  await seed(page, history({ count: 2, programId: 'gym-heavy-3' }));
  await page.goto('./#/start/age');
  await click(page, 'От 14 до 17');
  await page.getByRole('checkbox').check();
  const [a, b] = (await page.locator('.field').innerText()).match(/\d+/g)!.map(Number);
  await page.locator('.field input').fill(String(a * b));
  await click(page, 'Разрешаю');
  await click(page, /Здоровье и тонус/);
  await page.getByLabel('Возраст, лет', { exact: true }).fill('15');
  await page.getByRole('heading').first().click();
  await click(page, 'Дальше');
  await click(page, 'Ничего из этого');
  await click(page, 'Ничего');
  await click(page, 'Дальше');
  await click(page, /^В зале/);
  // Без взрослого рядом дальше не пускаем и по прямой ссылке.
  for (const step of ['equipment', 'look']) {
    await page.evaluate((x) => { location.hash = `/start/${x}`; }, step);
    await expect(page).toHaveURL(/#\/start\/place$/);
  }
  await page.getByRole('checkbox').check();
  await click(page, 'Дальше');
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
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('newlife')!));
  expect(s.profile.age).toBe('14-17');
  expect(s.plan).toBeNull();
  expect(s.workouts).toHaveLength(2);
});

test('слишком большой файл вместо копии не открываем', async ({ page }) => {
  await seed(page, history({ count: 1 }));
  await page.goto('./#/settings/data');
  await page.getByTestId('import').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.alloc(10_000_001, 32) });
  await expect(page.getByText('Этот файл не похож на копию NewLife')).toBeVisible();
});
