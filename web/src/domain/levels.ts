import { kb, type Level, type Place } from '../content/kb';
import { programs, type Program } from './programs';
import type { AgeGroup, Goal, Lift, Strength } from './types';

export interface LevelAnswers { months: number; break: number; technique: number }

const ORDER: Level[] = ['новичок', 'средний', 'продвинутый'];

export const isMinor = (age: AgeGroup) => age !== '18+';

/** Оценка максимума: вес × (1 + повторы / 30). */
export const estimateMax = (kg: number, reps: number) => kg * (1 + reps / 30);

function strengthScore(s: Strength | null): number | null {
  if (!s?.sex || !s.bodyKg) return null;
  const limits = kb.levels.strength[s.sex];
  const scores = (Object.entries(s.max) as [Lift, number][]).map(
    ([lift, max]) => 1 + limits[lift].filter((t) => max / s.bodyKg >= t).length,
  );
  return scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
}

export function levelFor(a: LevelAnswers, strength: Strength | null): Level {
  const parts = [a.months, a.break, a.technique];
  const s = strengthScore(strength);
  if (s !== null) parts.push(s);
  const avg = parts.reduce((x, y) => x + y, 0) / parts.length;
  if (avg < 2) return 'новичок';
  // Продвинутый только при стаже от 12 месяцев (ответ на 3 балла и выше).
  if (avg < 3 || a.months < 3) return 'средний';
  return 'продвинутый';
}

/** Программы, которые можно выбрать: до 18 только начальные, взрослым ещё и на уровень выше. */
export function availablePrograms(age: AgeGroup, level: Level, place: Place): Program[] {
  const max = isMinor(age) ? 0 : ORDER.indexOf(level) + 1;
  return programs.filter((p) => p.place === place && ORDER.indexOf(p.minLevel) <= max);
}

export function recommend(age: AgeGroup, level: Level, place: Place, goal: Goal): string {
  if (isMinor(age)) return kb.levels.select['новичок'][place][0];
  const list = kb.levels.select[level][place];
  if (goal === 'strength' && list.includes('gym-heavy-3')) return 'gym-heavy-3';
  return list.find((id) => id !== 'gym-heavy-3') ?? list[0];
}
