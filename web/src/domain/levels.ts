import type { AgeGroup, Profile } from './types';

export const isMinor = (age: AgeGroup) => age !== '18+';
/** Программы новой базы: с 14 лет и только когда здоровье или врач позволяют. Прежняя анкета этого не отменяет. */
export const canTrain = (p: Profile | null) => !!p && p.access === 'program' && p.age !== 'u14';

/** Оценка максимума: вес × (1 + повторы / 30). */
export const estimateMax = (kg: number, reps: number) => kg * (1 + reps / 30);
