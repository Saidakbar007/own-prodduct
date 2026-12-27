import type { AgeGroup } from './types';

export const isMinor = (age: AgeGroup) => age !== '18+';

/** Оценка максимума: вес × (1 + повторы / 30). */
export const estimateMax = (kg: number, reps: number) => kg * (1 + reps / 30);
