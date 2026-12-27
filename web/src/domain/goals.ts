import { client as api, goals, type Client } from '@baza/brain';
import { dayKey } from './practices';
import { OWN } from './programs';
import type { State } from './types';

type Sessions = NonNullable<Client['state']>['sessions'];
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
  const g = t && api.goalsView(client, dayKey(now)).goals.find((x) => x.lift === lift);
  if (g && !g.done && g.pct !== null && g.pct >= 100) throw new Error('Столько ты уже можешь. Поставь цель больше.');
  if (c.state!.program === OWN) client.state = { ...client.state!, sessions: pinOwn(c.state!.sessions, client.profile!.targets), proposal: c.state!.proposal };
  return { brain: { ...s.brain!, client } };
}
/** В своей программе цель ничего не перестраивает: только отмечаем упражнения, в которых она стоит. */
export const pinOwn = (sessions: Sessions, targets: Record<string, { done?: string | null }>): Sessions =>
  sessions.map((q) => ({ ...q, items: q.items.map((i) => ({ ...i, goal: targets[i.ex] && !targets[i.ex].done ? i.ex : null })) }));
/** Проверка цели на ближайшей тренировке с этим упражнением. */
export const tryGoal = (s: State, lift: string | null, now: number): Partial<State> => ({ brain: { ...s.brain!, client: api.tryGoal(s.brain!.client, lift, dayKey(now)) } });
export const goalText = (lift: string, t: Parameters<typeof goals.text>[1]) => goals.text(lift, t);
