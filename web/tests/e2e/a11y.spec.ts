import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Look } from '../../src/domain/types';
import { history } from './fixture';
import { seed } from './helpers';

const ROUTES = ['', 'progress', 'progress/spheres', 'know', 'know/Тело/Питание', 'sphere/Тело', 'sphere/Стресс', 'card/bench-press', 'card/emo-crisis', 'card/study-space', 'card/missed-week', 'tool/breath', 'tool/cushion', 'tool/timer/char-start', 'settings', 'settings/plan', 'settings/look', 'settings/data', 'settings/rules', 'start/age', 'start/spheres', 'workout'];
for (const color of ['lime', 'fire', 'ice'] as Look['color'][])
  for (const mode of ['dark', 'light'] as const)
    test(`доступность: ${color}, ${mode}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await seed(page, { ...history({ count: 6, look: { color, mode } }), focus: ['Деньги'] });
      const bad: string[] = [];
      for (const r of ROUTES) {
        await page.goto(`./#/${r}`);
        if (r === 'workout') { await page.goto('./#/'); await page.getByRole('button', { name: /Начать тренировку|Потренироваться/ }).click(); }
        await page.locator('h1').first().waitFor({ timeout: 4000 }).catch(() => bad.push(`${r}: нет h1`));
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
        for (const v of violations) bad.push(`${r}: ${v.id} ${v.nodes.slice(0, 2).map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`);
      }
      expect(bad).toEqual([]);
    });
