/** Свои темы: когда спросить снова. Забытое возвращается раньше, выученное позже. Чистые функции. */
import { daysBetween } from '../dates';
import { noon, plusDays } from './engine';
import type { Recall, Topic } from './types';

/**
 * Перерывы растут после каждого удачного ответа. Что перерывы полезнее повторения подряд, показано
 * (Cepeda и др., 2006; Rawson и Dunlosky о повторном вспоминании), точные числа дней выбрали мы.
 */
export const GAPS = [1, 3, 7, 16, 30];
/** За один раз не больше: дальше внимание уходит. */
export const ROUND = 10;
export const LIMIT = 300;
export type TopicState = 'new' | 'know' | 'due' | 'lost';

const last = (t: Topic) => t.seen[t.seen.length - 1];
export function stateOf(t: Topic, today: string): TopicState {
  const l = last(t);
  if (!l) return 'new';
  if (l.r === 'no') return 'lost';
  return t.due <= today || l.r === 'part' ? 'due' : 'know';
}
export const known = (list: Topic[], today: string) => list.filter((t) => stateOf(t, today) === 'know').length;
/** Что спросить сегодня: забытое, потом то, чему подошёл срок, потом новое. */
export function dueNow(list: Topic[], today: string): Topic[] {
  const rank = { lost: 0, due: 1, new: 2, know: 3 };
  return list.filter((t) => t.due <= today).sort((a, b) => rank[stateOf(a, today)] - rank[stateOf(b, today)] || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
}
/** Ответ на тему. Экзамен близко: повтор ставим не позже чем за день до него. */
export function answer(t: Topic, r: Recall, today: string, exam?: string): Topic {
  const box = r === 'yes' ? Math.min(t.box + 1, GAPS.length) : r === 'part' ? Math.max(0, t.box) : 0;
  const due = plusDays(today, r === 'yes' ? GAPS[box - 1] : 1);
  const eve = exam && daysBetween(noon(today), noon(exam)) > 1 ? plusDays(exam, -1) : null;
  // Второй ответ за день не продвигает дальше: память проверяет перерыв, а не повтор подряд.
  const again = last(t)?.day === today;
  return { ...t, box: again && r === 'yes' ? t.box : box, due: again && r === 'yes' ? plusDays(today, 1) : eve && due > eve && today < eve ? eve : due, seen: [...t.seen, { day: today, r }].slice(-30) };
}
/** Темы из текста: по одной на строке. Повторы и пустые строки пропускаем. */
export function addTopics(list: Topic[], text: string, today: string): Topic[] {
  const have = new Set(list.map((t) => t.t.toLowerCase()));
  let n = list.reduce((m, t) => Math.max(m, t.id), 0);
  const out = [...list];
  for (const raw of text.split('\n')) {
    const t = raw.replace(/^\s*(?:\d+[.)]|[-•*])\s*/, '').trim().slice(0, 120);
    if (!t || have.has(t.toLowerCase()) || out.length >= LIMIT) continue;
    have.add(t.toLowerCase());
    out.push({ id: ++n, t, box: 0, due: today, seen: [] });
  }
  return out;
}
