import { client as api, goals, type Client } from '@baza/brain';
import { dayKey } from './practices';
import type { State } from './types';

type Pair = { w?: number | null; r?: number | null };
const filled = (t: Record<string, Pair>) => Object.fromEntries(Object.entries(t).filter(([, x]) => x.w || x.r));

/** Проверка целей до сохранения: понятная причина вместо ошибки. */
export const goalLifts = { problem: (t: Record<string, Pair>) => goals.parse(filled(t)).error, filled };

export const viewGoals = (c: Client, now: number) => api.goalsView(c, dayKey(now));

/** Меняет одну цель. null убирает её. Уже достигнутые остаются в списке. */
export function setGoal(s: State, lift: string, t: Pair | null, now: number): Partial<State> {
  const c = s.brain!.client;
  const { [lift]: _old, ...rest } = c.profile!.targets;
  const client = api.saveGoals(c, t ? { ...rest, [lift]: t } : rest, dayKey(now));
  return { brain: { ...s.brain!, client } };
}
/** Проверка цели на ближайшей тренировке с этим упражнением. */
export const tryGoal = (s: State, lift: string | null, now: number): Partial<State> => ({ brain: { ...s.brain!, client: api.tryGoal(s.brain!.client, lift, dayKey(now)) } });
