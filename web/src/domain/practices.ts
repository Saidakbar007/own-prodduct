import { card, sphereOf, visibleCards, type Card, type KnowledgeCard } from '../content/kb';
import { addDays } from './dates';
import type { Practice } from './types';

/** Больше трёх дел сразу не даём: лишние мешают делать главное. */
export const MAX_PRACTICES = 3;

export function dayKey(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const active = (list: Practice[]) => list.filter((p) => p.active);

export function take(list: Practice[], id: string, now: number): Practice[] {
  if (list.some((p) => p.card === id && p.active) || active(list).length >= MAX_PRACTICES) return list;
  // Возвращаем старое дело вместе с историей, а не заводим с нуля.
  if (list.some((p) => p.card === id)) return list.map((p) => (p.card === id ? { ...p, active: true } : p));
  return [...list, { card: id, since: now, days: [], active: true }];
}
export const drop = (list: Practice[], id: string) =>
  list.flatMap((p) => (p.card !== id ? [p] : p.days.length ? [{ ...p, active: false }] : []));

export function toggleDay(list: Practice[], id: string, now: number): Practice[] {
  const k = dayKey(now);
  return list.map((p) => (p.card !== id ? p : { ...p, days: p.days.includes(k) ? p.days.filter((d) => d !== k) : [...p.days, k] }));
}

/** Сколько раз сделано за последние 28 дней по сферам. */
export function bySphere(list: Practice[], now: number): Map<string, number> {
  const from = dayKey(addDays(now, -27));
  const out = new Map<string, number>();
  for (const p of list) {
    const c = card(p.card);
    const n = p.days.filter((d) => d >= from).length;
    if (c && n) out.set(sphereOf(c), (out.get(sphereOf(c)) ?? 0) + n);
  }
  return out;
}

/** Темы, в которых действие можно повторять изо дня в день. Карточки других сфер подходят, кроме списка ниже. */
const DAILY_TOPICS = new Set(['Сон и восстановление', 'Питание', 'Привычки']);
/** Разовые шаги и срочные случаи: делать их каждый день незачем, советовать «на сегодня» тоже. */
const NOT_DAILY = new Set([
  'stress-panic', 'stress-exam', 'emo-when-help', 'emo-crisis', 'career-offer', 'career-interview', 'career-first-experience',
  'money-auto', 'money-debt', 'money-scam', 'money-trading', 'money-gambling', 'social-hurt', 'social-blackmail',
  'couple-control', 'couple-apology', 'couple-third-view', 'focus-notify', 'focus-friction', 'char-story',
]);
export const canTake = (c: Card): c is KnowledgeCard =>
  c.type === 'knowledge' && !NOT_DAILY.has(c.id) && (c.sphere !== undefined || DAILY_TOPICS.has(c.topic));

/** Карточка дня: сначала из выбранных сфер, потом про сон, еду и привычки. По кругу, без случайности. */
export function cardOfDay(minor: boolean, focus: string[], taken: string[], dayNumber: number): KnowledgeCard | null {
  const pool = visibleCards(minor).filter(canTake).filter((c) => c.level_from === 'новичок' && c.id !== 'ramadan' && !taken.includes(c.id));
  const chosen = pool.filter((c) => c.sphere && focus.includes(c.sphere));
  const list = chosen.length ? chosen : pool.filter((c) => !c.sphere);
  return list.length ? list[dayNumber % list.length] : null;
}
