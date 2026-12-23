import { card, CORE, sphereOf, URGENT_CARDS, visibleCards, type Card, type KnowledgeCard } from '../content/kb';
import { addDays } from './dates';
import type { Practice, Workout } from './types';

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

/** Дело сделано один раз сегодня, без обещания повторять каждый день. */
export function markToday(list: Practice[], id: string, now: number): Practice[] {
  const k = dayKey(now);
  if (!list.some((p) => p.card === id)) return [...list, { card: id, since: now, days: [k], active: false }];
  return list.map((p) => (p.card !== id || p.days.includes(k) ? p : { ...p, days: [...p.days, k] }));
}
export const unmarkToday = (list: Practice[], id: string, now: number) =>
  list.map((p) => (p.card === id ? { ...p, days: p.days.filter((d) => d !== dayKey(now)) } : p)).filter((p) => p.active || p.days.length);

/** Сколько дел сделано за последние 30 дней по сферам. Тренировка тоже дело для тела. */
export function bySphere(list: Practice[], now: number, workouts: Workout[] = []): Map<string, number> {
  const from = dayKey(addDays(now, -29));
  const out = new Map<string, number>();
  const trained = workouts.filter((w) => dayKey(w.endedAt) >= from).length;
  if (trained) out.set(CORE, trained);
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
  'stress-panic', 'stress-exam', 'emo-when-help', 'career-offer', 'career-interview', 'career-first-experience',
  'money-auto', 'money-debt', 'money-scam', 'money-trading', 'money-gambling',
  'couple-apology', 'couple-third-view', 'focus-notify', 'focus-friction', 'char-story',
  // Горе, разрыв, выгорание и подобное приходят не по расписанию: их ищут, а не получают делом дня.
  'stress-burnout', 'emo-grief', 'emo-social-anxiety', 'career-impostor', 'couple-breakup', 'couple-consent', 'couple-money',
  'money-pyramid', 'money-installments', 'char-forgive-other', 'creatine-adult', 'alcohol-sleep',
]);
export const canTake = (c: Card): c is KnowledgeCard =>
  c.type === 'knowledge' && !NOT_DAILY.has(c.id) && !URGENT_CARDS.has(c.id) && (c.sphere !== undefined || DAILY_TOPICS.has(c.topic));

/** Карточка дня: сначала из выбранных сфер, потом про сон, еду и привычки. По кругу, без случайности. */
export function cardOfDay(minor: boolean, focus: string[], taken: string[], dayNumber: number): KnowledgeCard | null {
  const pool = visibleCards(minor).filter(canTake).filter((c) => c.level_from === 'новичок' && c.id !== 'ramadan' && !taken.includes(c.id));
  const chosen = pool.filter((c) => c.sphere && focus.includes(c.sphere));
  const list = chosen.length ? chosen : pool.filter((c) => !c.sphere);
  return list.length ? list[dayNumber % list.length] : null;
}
