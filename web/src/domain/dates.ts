export const DAY_MS = 86_400_000;
export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function startOfDay(t: number): Date {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d;
}
/** 0 = понедельник. */
export const weekday = (t: number) => (new Date(t).getDay() + 6) % 7;

export function addDays(t: number, n: number): number {
  const d = new Date(t);
  d.setDate(d.getDate() + n);
  return d.getTime();
}
/** Разница в календарных днях, не зависит от перевода часов. */
export function daysBetween(a: number, b: number): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY_MS);
}
export const sameDay = (a: number, b: number) => daysBetween(a, b) === 0;

export function weekOf(t: number): number[] {
  const monday = addDays(startOfDay(t).getTime(), -weekday(t));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}
/** Ближайший тренировочный день строго после указанного. */
export function nextTraining(days: number[], after: number): number | null {
  for (let i = 1; i <= 7; i++) {
    const t = addDays(startOfDay(after).getTime(), i);
    if (days.includes(weekday(t))) return t;
  }
  return null;
}
export const fmtDay = (t: number) =>
  new Intl.DateTimeFormat('ru', { weekday: 'short', day: 'numeric', month: 'long' }).format(t);

export function plural(n: number, one: string, few: string, many: string): string {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b === 1) return one;
  return b >= 2 && b <= 4 ? few : many;
}
export const num = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
/** Подходы и повторы словами: «4 подхода по 8–20». */
export const setsText = (n: number, reps: string | number) => `${n}\u00a0${plural(n, 'подход', 'подхода', 'подходов')} по\u00a0${String(reps).replace('–', '\u2060–\u2060')}`;
