/** Замер в первый день и через 4 недели: честное «было и стало». */
import { daysBetween } from '../dates';
import { noon, plusDays, spheresOf } from './engine';
import type { Gauge, Packs, SphereId, SpheresState } from './types';

/** Через столько дней сравниваем. */
export const CYCLE = 28;
/** Про обещания не спрашиваем того, кому нужна помощь с зависимостью: это не вопрос силы воли. */
export const gaugesOf = (s: SpheresState, packs: Packs, id: SphereId): Gauge[] => (packs[id]?.gauge ?? []).filter((g) => !(g.id === 'kept' && addicted(s)));
export const addicted = (s: Pick<SpheresState, 'deep'>): boolean => s.deep.character?.goal === 'break' && ['drink', 'bets'].includes(String(s.deep.character.habit));
/** Сфера, где первого замера ещё нет. Пропущенный второй раз не спрашиваем. */
export const needsGauge = (s: SpheresState, packs: Packs): SphereId | undefined =>
  spheresOf(s, packs).find((id) => gaugesOf(s, packs, id).some((g) => !s.gauges.some((x) => x.sphere === id && x.id === g.id)));
export const saveGauge = (s: SpheresState, sphere: SphereId, day: string, v: Record<string, number | null>): SpheresState => ({
  ...s, gauges: [...s.gauges.filter((x) => !(x.sphere === sphere && x.day === day)), ...Object.entries(v).map(([id, n]) => ({ sphere, id, day, v: n }))],
});

const values = (s: SpheresState, sphere: SphereId, id: string) => s.gauges.filter((x) => x.sphere === sphere && x.id === id).sort((a, b) => (a.day < b.day ? -1 : 1));
/** Между замерами хотя бы две недели, иначе сравнивать нечего. */
const GAP = 14;
/** «Было»: последний замер до конца программы, даже если сферу добавили в середине. «Стало»: последний через 4 недели. */
const pair = (s: SpheresState, sphere: SphereId, id: string) => {
  const all = values(s, sphere, id);
  const first = all.filter((x) => x.day < plusDays(s.start, CYCLE)).at(-1);
  const from = first && first.day > plusDays(s.start, CYCLE - GAP) ? plusDays(first.day, GAP) : plusDays(s.start, CYCLE);
  return { before: first?.v ?? null, from, after: all.filter((x) => x.day >= from).at(-1) };
};
export const cycleDone = (s: SpheresState, today: string) => daysBetween(noon(s.start), noon(today)) >= CYCLE;
/** Сферы, где пора измерить второй раз: первое число есть, второго нет. */
export const again = (s: SpheresState, packs: Packs, today: string): SphereId[] =>
  cycleDone(s, today) ? spheresOf(s, packs).filter((id) => { const p = gaugesOf(s, packs, id).map((g) => pair(s, id, g.id)); return p.some((x) => x.before !== null && x.from <= today) && !p.some((x) => x.after); }) : [];

/** Первый замер был недавно: с какого дня сравним. */
export const later = (s: SpheresState, packs: Packs, id: SphereId, today: string): string | null =>
  gaugesOf(s, packs, id).map((g) => pair(s, id, g.id)).find((x) => x.before !== null && !x.after && x.from > today)?.from ?? null;

export interface Change { sphere: SphereId; gauge: Gauge; before: number; after: number; /** Больше нуля: стало лучше. */ diff: number }
export const changes = (s: SpheresState, packs: Packs): Change[] => spheresOf(s, packs).flatMap((sphere) => gaugesOf(s, packs, sphere).flatMap((gauge) => {
  const { before, after } = pair(s, sphere, gauge.id);
  return before === null || !after || after.v === null ? [] : [{ sphere, gauge, before, after: after.v, diff: (after.v - before) * (gauge.better === 'up' ? 1 : -1) }];
}));
/** Сколько раз сделал дела сферы с начала программы. */
export const deeds = (s: SpheresState, id: SphereId) => s.runs.filter((r) => r.sphere === id).reduce((n, r) => n + r.marks.filter((m) => m.r === 'done' && m.day >= s.start).length, 0);
/** Новые 4 недели. Где не помогло, методы уходят и на их место придут другие. */
export const nextCycle = (s: SpheresState, today: string, other: SphereId[]): SpheresState => {
  const gone = s.runs.filter((r) => other.includes(r.sphere));
  return { ...s, start: today, today: null, runs: s.runs.filter((r) => !gone.includes(r)), off: [...s.off, ...gone.map((r) => r.id)] };
};
