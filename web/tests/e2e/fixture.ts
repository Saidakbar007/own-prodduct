import { questions } from '@baza/brain';
import * as brain from '../../src/domain/brain';
import { sessionKind, startWorkout } from '../../src/domain/session';
import type { Look, Plan, Profile, State, Workout } from '../../src/domain/types';

const DAY = 86_400_000;
/** История: count тренировок с шагом gap дней, последняя закончилась ago дней назад. */
export function history(o: { programId?: string; days?: number[]; count: number; gap?: number; ago?: number; look?: Partial<Look>; profile?: Partial<Profile> }): State {
  const profile: Profile = { age: '18+', goal: 'muscle', place: 'зал', level: 'средний', hadBreak: false, strength: null, access: 'program', ...o.profile };
  const plan: Plan = { runId: 'r1', programId: o.programId ?? 'gym-4w', days: o.days ?? [0, 2, 4], time: '18:30', weekBase: 0, halfFirstWeek: false, variants: {}, lagging: null };
  const gap = o.gap ?? 2;
  const end = Date.now() - (o.ago ?? 1) * DAY;
  const workouts: Workout[] = [];
  for (let n = 0; n < o.count; n++) {
    const at = end - (o.count - 1 - n) * gap * DAY;
    const w = startWorkout(profile, plan, workouts, sessionKind(plan, workouts, at), at - 3_000_000);
    w.endedAt = at;
    for (const i of w.items) i.sets = i.sets.map((s) => ({ ...s, reps: n % 3 ? i.rx.hi : Math.max(i.rx.lo, i.rx.hi - 1), done: true, rir: i.rx.reserve[1] }));
    workouts.push(w);
  }
  return { v: 1, look: { color: 'lime', mode: 'dark', figure: 'male', ...o.look }, profile, plan, workouts, active: null, brain: null, practices: [], hurts: [], peak: null, focus: [], spheres: null, reminders: false, cushion: null, notes: {}, body: [], backupAt: 0, installHintHidden: false };
}

export const GOOD = { sleep_h: 8, meals: 3, last_meal_h: 2, energy: 4, sore: ['none'], activity: 'none', stress: 2, pain: 0, alarm: 'none' };
const ANSWERS = {
  goal: 'mass', sex: 'm', age: 28, height_cm: 180, weight_kg: 80, limitations: ['none'], experience: 'inter', layoff: 'none', place: 'gym',
  equipment: questions.PRESETS.gym, db_max: 40, bar_jump: 2.5, known: { bench: { w: 100, r: 1 } }, targets: {}, max_pullups: 8, max_pushups: 30,
  sleep_h: 8, stress: 2, meals: 3, job_load: 2, sport_days: 0, days: [0, 1, 2, 3, 4, 5, 6], session_min: 60, priorities: ['none'], style: 'any',
};
/** История по новой базе: count тренировок через день, последняя ago дней назад. trainToday: сегодня день тренировки в любой день недели. */
export function bazaHistory(o: { count: number; ago?: number; program?: string; look?: Partial<Look>; answers?: object; age?: Profile['age']; trainToday?: boolean }): State {
  const start = Date.now() - ((o.ago ?? 2) + Math.max(0, o.count - 1) * 2) * DAY;
  let s: State = { ...history({ count: 0, look: o.look, profile: { age: o.age ?? '18+' } }), plan: null, workouts: [] };
  const b = brain.saveAnswers(brain.emptyBrain(start), { ...ANSWERS, ...o.answers }, false, start);
  if (Object.keys(b.errors).length) throw new Error(JSON.stringify(b.errors));
  s = { ...s, brain: b.brain };
  s = { ...s, ...brain.startProgram(s, b.brain, o.program ?? brain.options(b.brain).options[0].id, '18:30', start) };
  for (let n = 0; n < o.count; n++) {
    const now = start + n * 2 * DAY;
    s = { ...s, ...brain.day(s, now).patch };
    s = { ...s, ...brain.startWorkout(s, GOOD, now) };
    const w = s.active!.workout;
    s = { ...s, ...brain.finishWorkout(s, { ...w, endedAt: now + 3_000_000, items: w.items.map((i) => ({ ...i, sets: i.sets.map((x) => ({ ...x, kg: i.loaded ? x.kg || 20 : 0, reps: i.rx.hi, done: true, rir: 2 })) })) }, '') };
  }
  if (o.trainToday) {
    const today = (new Date().getDay() + 6) % 7, days = [0, 2, 4].map((d) => (today + d) % 7).sort();
    s.plan!.days = days;
    s.brain!.client.state!.days = days;
  }
  return s;
}
