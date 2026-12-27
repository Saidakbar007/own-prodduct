import { hasKg, META, type Group } from '../content/exerciseMeta';
import type { ItemLog, Workout } from './types';

export interface Trend {
  card: string;
  group: Group | null;
  unit: 'кг' | 'повт.' | 'с';
  points: number[];
  first: number;
  last: number;
  /** Прирост: больше нуля значит стало лучше, в том числе меньше помощи в гравитроне. */
  gain: number;
}

const done = (i: ItemLog) => i.sets.filter((s) => s.done);

export function trends(workouts: Workout[]): Trend[] {
  const map = new Map<string, ItemLog[]>();
  for (const w of workouts) {
    if (w.kind !== 'full' || w.easy) continue;
    for (const i of w.items) if (done(i).length) map.set(i.card, [...(map.get(i.card) ?? []), i]);
  }
  return [...map].map(([card, items]) => {
    const m = META[card];
    const weighted = hasKg(m.load) && items.some((i) => done(i).some((s) => s.kg > 0));
    const points = items.map((i) => {
      const v = done(i).map((s) => (weighted ? s.kg : s.reps));
      return m.load === 'assist' ? Math.min(...v) : Math.max(...v);
    });
    const first = points[0];
    const last = points.at(-1)!;
    return {
      card,
      group: m.group,
      unit: weighted ? 'кг' : items[0].rx.unit === 'sec' ? 'с' : 'повт.',
      points,
      first,
      last,
      gain: weighted && m.load === 'assist' ? first - last : last - first,
    };
  });
}

/** Самый большой прирост в группе мышц. Килограммы важнее повторов. */
export function groupGain(list: Trend[], g: Group): Trend | null {
  const own = list.filter((t) => t.group === g && t.gain > 0);
  const best = (u: Trend['unit']) => own.filter((t) => t.unit === u).sort((a, b) => b.gain - a.gain)[0];
  return best('кг') ?? best('повт.') ?? null;
}

export interface Change { card: string; text: string }

/** Что стало лучше по сравнению с прошлым разом. */
export function changes(w: Workout, all: Workout[]): Change[] {
  const before = all.filter((x) => x.endedAt < w.endedAt && x.kind === 'full' && !x.easy);
  return w.items.flatMap((i) => {
    const now = done(i);
    const prev = before
      .filter((x) => x.programId === w.programId && x.day === w.day)
      .flatMap((x) => x.items)
      .findLast((x) => x.card === i.card && done(x).length);
    if (!now.length || !prev) return [];
    const m = META[i.card];
    const top = (x: ItemLog) => Math.max(...done(x).map((s) => s.kg));
    const sum = (x: ItemLog) => done(x).reduce((a, s) => a + s.reps, 0);
    const kg = m.load === 'assist' ? top(prev) - top(i) : top(i) - top(prev);
    const fmt = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
    if (kg > 0) return [{ card: i.card, text: m.load === 'assist' ? `помощь −${fmt(kg)} кг` : `+${fmt(kg)} кг` }];
    const reps = sum(i) - sum(prev);
    if (kg === 0 && reps > 0) return [{ card: i.card, text: `+${reps} ${i.rx.unit === 'sec' ? 'с' : 'повт.'}` }];
    return [];
  });
}

const weighs = (id: string) => hasKg(META[id].load) && META[id].load !== 'assist';

/** Самый тяжёлый подход упражнения, при равном весе тот, где больше повторов. */
export function bestSet(all: Workout[], id: string): { kg: number; reps: number; at: number } | null {
  if (!weighs(id)) return null;
  const sets = all.flatMap((w) => w.items.filter((i) => i.card === id).flatMap((i) => done(i).map((s) => ({ kg: s.kg, reps: s.reps, at: w.endedAt }))));
  return sets.filter((s) => s.kg > 0).sort((a, b) => b.kg - a.kg || b.reps - a.reps || a.at - b.at)[0] ?? null;
}

/** Упражнения, в которых сегодня поднят вес больше, чем когда-либо раньше. Первая запись рекордом не считается. */
export function records(w: Workout, all: Workout[]): Set<string> {
  const before = all.filter((x) => x.endedAt < w.endedAt);
  return new Set([...new Set(w.items.map((i) => i.card))].filter((id) => {
    const now = bestSet([w], id);
    const old = bestSet(before, id);
    return !!now && !!old && now.kg > old.kg;
  }));
}
