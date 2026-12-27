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
  return { v: 1, look: { color: 'lime', mode: 'dark', figure: 'male', ...o.look }, profile, plan, workouts, active: null, brain: null, practices: [], focus: [], reminders: false, cushion: null, notes: {}, body: [], backupAt: 0, installHintHidden: false };
}
