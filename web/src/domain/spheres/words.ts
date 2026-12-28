/** «Слово»: одно обещание себе на день и честный ответ вечером. Серий и штрафов нет. */
import { isCrisis } from '../../content/danger';
import { plusDays } from './engine';
import type { Recall, SpheresState } from './types';

export const wordOf = (s: SpheresState, day: string) => s.words.find((w) => w.day === day);
export function setWord(s: SpheresState, day: string, t: string): SpheresState {
  const v = t.trim().slice(0, 140);
  // Это не обещание, а беда: не записываем, на экране остаётся помощь.
  if (isCrisis(v)) return s;
  const rest = s.words.filter((w) => w.day !== day);
  return { ...s, words: v ? [...rest, { day, t: v, r: null }].slice(-60) : rest };
}
export const keepWord = (s: SpheresState, day: string, r: Recall | null): SpheresState => ({ ...s, words: s.words.map((w) => (w.day === day ? { ...w, r } : w)) });
/** Сколько слов сдержано за 4 недели. Без ответа не считаем: это не провал. */
export function kept(s: SpheresState, today: string): { yes: number; of: number } {
  const list = s.words.filter((w) => w.r && w.day > plusDays(today, -28));
  return { yes: list.filter((w) => w.r === 'yes').length, of: list.length };
}
