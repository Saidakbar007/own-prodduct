/** Связь сфер с остальным приложением: возраст, тренировка на сегодня, следующий вопрос. */
import { check, day as openDay } from '../brain';
import { sameDay, weekday } from '../dates';
import { canTrain } from '../levels';
import { dayKey } from '../practices';
import { isBaza, program as bodyProgram } from '../programs';
import { dayOf, position } from '../session';
import type { Profile, State } from '../types';
import { ASK, deepAsks, type Ask } from './ask';
import type { Training } from './council';
import { ranked, type Ctx } from './engine';
import type { Life, Packs, SphereId, SpheresState } from './types';
import { minutesOf } from './week';

/** Сферы с программами открыты с 14 лет. Точного возраста нет: берём нижнюю границу группы. */
export const ageOf = (s: Pick<State, 'profile' | 'brain'>): number => {
  if (!s.profile || s.profile.age === 'u14') return 0;
  const n = s.brain?.client.profile?.age;
  return s.profile.age === '18+' ? Math.max(18, n ?? 18) : Math.min(17, Math.max(14, n ?? 14));
};
export const openSpheres = (p: Profile | null, ready: SphereId[]) => (p && p.age !== 'u14' ? ready : []);
/** Прежний допуск к тренировкам: у программ для зала и у детской свой. */
const trainsNow = (s: State) => !!s.plan && s.profile?.access === 'program';
export function ctxOf(s: State, packs: Packs): Ctx {
  const days = s.peak?.days ?? s.plan?.days;
  return { packs, age: ageOf(s), train: trainsNow(s) && days ? { days, time: minutesOf(s.plan!.time), min: s.brain?.client.profile?.session_min ?? 60 } : null };
}
const NEUTRAL = { alarm: 'none', meals: 3, last_meal_h: 2, sore: ['none'], activity: 'none', stress: 2, pain: 0 };
export interface BodyToday { patch: Partial<State>; due: boolean; done: boolean; name: string; min: number; training: Training | null }
/** Тренировка на сегодня. Нагрузку и перенос решает brain.ts, здесь только вопрос к нему. */
export function bodyToday(s: State, now: number): BodyToday | null {
  if (!trainsNow(s)) return null;
  const plan = s.plan!;
  const last = s.workouts.findLast((w) => sameDay(dayOf(w), now)), done = !!last;
  const full = () => ({ mode: 'full', text: '' });
  if (s.peak) { const due = s.peak.days.includes(weekday(now)); return { patch: {}, due: due && !done, done, name: 'Подготовка к рекорду', min: 60, training: due && !done ? { min: 60, verdict: full } : null }; }
  if (!isBaza(plan.programId)) {
    const p = bodyProgram(plan.programId), pos = position(plan, s.workouts);
    const due = plan.days.includes(weekday(now)) && !done && !pos.finished;
    return { patch: {}, due, done, name: (last ? last.name ?? p.days[last.day]?.name : p.days[pos.day]?.name) ?? p.title, min: 45, training: due ? { min: 45, verdict: full } : null };
  }
  if (!canTrain(s.profile) || !s.brain?.client.state) return null;
  const { patch, home } = openDay(s, now);
  if (!home.plan) return { patch, due: false, done, name: last?.name ?? '', min: 0, training: null };
  const due = !done && home.upcoming[0]?.date === dayKey(now);
  const brain = patch.brain ?? s.brain;
  return {
    patch, due, done, name: last?.name ?? home.plan.name, min: home.plan.minutes,
    training: due ? { min: home.plan.minutes, verdict: (a) => { try { return check(brain, { ...NEUTRAL, ...a }); } catch { return full(); } } } : null,
  };
}

/** Вопрос дня: только без ответа и только если от ответа изменится порядок методов. */
export function nextAsk(s: SpheresState, c: Ctx, today: string): { sphere: SphereId; ask: Ask } | null {
  if (s.asked === today || s.start === today) return null;
  for (const id of [s.life.main, ...s.life.more]) {
    if (!c.packs[id]) continue;
    for (const ask of deepAsks(id, s.deep, true, c.age < 18)) {
      if (ask.type === 'date' || s.deep[id]?.[ask.id] !== undefined) continue;
      const orders = new Set(ask.options!.map((o) => ranked({ ...s, deep: { ...s.deep, [id]: { ...s.deep[id], [ask.id]: ask.type === 'many' ? [o.v] : o.v } } }, c, id, today).map((m) => m.id).join()));
      if (orders.size > 1) return { sphere: id, ask };
    }
  }
  return null;
}
export const EMPTY_LIFE: Life = { busy: [], blocks: [], ride: { by: 'none', min: 0, seat: false }, home: null, quiet: null, money: null, bed: 23 * 60 + 30, up: 7 * 60, peak: null, minutes: 30, main: 'study', more: [], quits: null };
export const sphereName = (id: SphereId) => ASK[id].name;
export const sphereOfMethod = (id: string) => id.split('-')[0] as SphereId;
