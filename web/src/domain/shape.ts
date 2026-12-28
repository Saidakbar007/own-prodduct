/**
 * Проверка записей, пришедших из файла или памяти телефона. Копию может прислать кто угодно, поэтому тип каждого
 * поля проверяем до показа: чужой файл не должен закрыть человеку приложение.
 * Обязательное поле с неверным типом: запись не открываем. Необязательное: просто убираем его.
 */
import { META } from '../content/exerciseMeta';
import { programs } from './programs';
import type { ItemLog, Plan, Profile, Rx, SetLog, Workout } from './types';

type Obj = Record<string, unknown>;
export const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
export const isText = (x: unknown): x is string => typeof x === 'string';
/** Обычное число: не бесконечность и не такое, от которого зависнет экран. */
export const isNum = (x: unknown, max = 1e6): x is number => typeof x === 'number' && Math.abs(x) <= max;
export const isCount = (x: unknown, max = 1000): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= max;
/** Время в миллисекундах, с которым умеет работать Date. */
export const isTime = (x: unknown): x is number => typeof x === 'number' && x >= 0 && x <= 8e15;
export const isDay = (x: unknown): x is string => isText(x) && /^\d{4}-\d\d-\d\d$/.test(x) && !Number.isNaN(Date.parse(x));
export const isWeekdays = (x: unknown): x is number[] => Array.isArray(x) && x.length <= 7 && x.every((d) => isCount(d, 6));
export const isList = <T>(x: unknown, ok: (v: unknown) => v is T, max = 1000): x is T[] => Array.isArray(x) && x.length <= max && x.every(ok);

const okSet = (q: unknown): q is SetLog => isObj(q) && isNum(q.kg) && isNum(q.reps);
const okRx = (r: unknown): r is Rx => isObj(r) && isCount(r.sets, 100) && isNum(r.lo) && isNum(r.hi) && isNum(r.rest) && isText(r.unit) && isText(r.per)
  && Array.isArray(r.reserve) && r.reserve.length === 2 && r.reserve.every((n) => isNum(n));
const okItem = (i: unknown): i is ItemLog => isObj(i) && isText(i.card) && !!META[i.card] && okRx(i.rx) && isList(i.sets, okSet, 100);

/** Поля, без которых запись обходится: с неверным типом их убираем. */
const drop = <T extends object>(x: T, rules: { [K in keyof T]?: (v: unknown) => boolean }): T => {
  const bad = (Object.keys(rules) as (keyof T)[]).filter((k) => x[k] !== undefined && !rules[k]!(x[k]));
  if (!bad.length) return x;
  const out = { ...x };
  for (const k of bad) delete out[k];
  return out;
};
const cleanItem = (i: ItemLog): ItemLog => drop(i, {
  key: isText, step: isNum, plan: isNum, pain: isNum, why: (v) => isList(v, isText), warm: (v) => isList(v, okSet, 100),
});

/** Тренировка из записей или null, если открыть её нельзя. */
export function cleanWorkout(w: unknown): Workout | null {
  if (!isObj(w) || !isText(w.id) || !isText(w.runId) || !isText(w.programId) || !isTime(w.startedAt) || !isTime(w.endedAt) || !isList(w.items, okItem, 200)) return null;
  const x = drop({ ...w, items: w.items.map(cleanItem) } as unknown as Workout, { name: isText, brain: (v) => isNum(v, 1e15), peak: isText, peakDay: isDay });
  // День ищем в программе только для старых записей без названия: не нашли, называем просто.
  const known = x.name !== undefined || programs.find((p) => p.id === x.programId)?.days[x.day];
  return known ? x : { ...x, name: 'Тренировка' };
}

const okStrength = (x: unknown) => isObj(x) && isNum(x.bodyKg) && isObj(x.max) && Object.values(x.max).every((n) => isNum(n));
export const okProfile = (p: unknown): p is Profile => isObj(p) && ['u14', '14-17', '18+'].includes(p.age as string) && ['program', 'health', 'cards', 'life'].includes(p.access as string)
  && isText(p.goal) && isText(p.place) && ['новичок', 'средний', 'продвинутый'].includes(p.level as string) && (p.strength == null || okStrength(p.strength));
export const okPlan = (p: unknown): p is Plan => isObj(p) && isText(p.runId) && isText(p.programId) && isWeekdays(p.days) && p.days.length > 0
  && isText(p.time) && /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time) && Number.isInteger(p.weekBase) && isNum(p.weekBase, 1e5)
  && isObj(p.variants) && Object.values(p.variants).every((v) => isText(v) && !!META[v])
  && (p.shift === undefined || isNum(p.shift, 1e5));
