import { addDays, sameDay, startOfDay, weekday } from './dates';
import { position } from './session';
import type { Plan, State, Workout } from './types';

const BEFORE_MIN = 30;
const LIMIT = 30;

/** Моменты напоминаний на ближайшие 30 тренировок. День, когда уже тренировался, пропускаем. */
export function reminderTimes(plan: Plan, workouts: Workout[], now: number): number[] {
  const pos = position(plan, workouts);
  const need = Math.min(LIMIT, pos.total - pos.done);
  const [h, m] = plan.time.split(':').map(Number);
  const out: number[] = [];
  for (let i = 0; out.length < need && i < 7 * LIMIT; i++) {
    const day = addDays(startOfDay(now).getTime(), i);
    if (!plan.days.includes(weekday(day)) || workouts.some((w) => sameDay(w.endedAt, day))) continue;
    const at = new Date(day);
    at.setHours(h, m - BEFORE_MIN);
    if (at.getTime() > now) out.push(at.getTime());
  }
  return out;
}

export const wantedReminders = (s: State, now: number): number[] =>
  s.reminders && s.plan && s.profile?.access === 'program' ? reminderTimes(s.plan, s.workouts, now) : [];
