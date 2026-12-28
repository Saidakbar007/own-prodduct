/** Одно живое число сферы для «Сегодня» и экрана сферы. Нечего показать: null. */
import { plural, weekOf } from '../dates';
import { dayKey } from '../practices';
import type { State } from '../types';
import { duration } from './council';
import { noon } from './engine';
import { reserveDays } from './reserve';
import { known } from './topics';
import type { SphereId, SpheresState } from './types';
import { kept } from './words';

export interface Live { n: string; of?: string; t: string; to: string }
export function live(id: SphereId, sp: SpheresState, cushion: State['cushion'], day: string): Live {
  const path = `path/${id}`;
  if (id === 'study' && sp.topics.length) return { n: String(known(sp.topics, day)), of: `/${sp.topics.length}`, t: `${plural(sp.topics.length, 'тему', 'темы', 'тем')} помнишь`, to: 'exam' };
  const days = id === 'money' ? reserveDays(cushion) : null;
  if (days !== null) return { n: String(days), t: `${plural(days, 'день', 'дня', 'дней')} запаса`, to: 'tool/cushion' };
  const nights = id === 'calm' ? sp.nights.slice(-7) : [];
  if (nights.length >= 3) return { n: duration(Math.round((nights.reduce((n, x) => n + x.sleep, 0) / nights.length) * 2) * 30), t: `сна в среднем за ${nights.length} ${plural(nights.length, 'ночь', 'ночи', 'ночей')}`, to: path };
  const k = id === 'character' ? kept(sp, day) : { yes: 0, of: 0 };
  if (k.of) return { n: String(k.yes), of: `/${k.of}`, t: 'слов сдержано', to: 'word' };
  const week = new Set(weekOf(noon(day)).map(dayKey));
  const n = sp.runs.filter((r) => r.sphere === id).reduce((m, r) => m + r.marks.filter((q) => q.r === 'done' && week.has(q.day)).length, 0);
  return { n: String(n), t: `${plural(n, 'дело', 'дела', 'дел')} за неделю`, to: path };
}
