/** Отчёт после тренировки: подходы, записанные разом, а не по ходу. */
import type { ItemLog, SetLog } from './types';

/** Записать подходы упражнения разом. Несделанные подходы плана остаются пустыми. */
export function writeSets(i: ItemLog, list: { kg: number; reps: number }[], now: number, rir?: number | null): ItemLog {
  const last = rir === undefined ? i.sets.findLast((x) => x.done)?.rir ?? null : rir;
  const sets: SetLog[] = list.map((x, k) => ({ ...x, done: true, rir: k === list.length - 1 ? last : i.sets[k]?.done ? i.sets[k].rir : null, at: i.sets[k]?.at ?? now }));
  const like = i.sets[0];
  while (sets.length < i.rx.sets) { const from = i.sets[sets.length] ?? like; sets.push({ kg: from.kg, reps: from.reps, done: false, rir: null }); }
  return { ...i, skipped: false, sets };
}
/** Вес ещё не известен: «как в плане» сказать нельзя, его впишет человек. */
export const needsKg = (i: ItemLog) => !!i.loaded && (!!i.calibrate || i.sets.some((x) => !x.done && x.kg <= 0)) && !i.sets.some((x) => x.done);
export const asPlanned = (i: ItemLog, now: number): ItemLog => writeSets(i, i.sets.map(({ kg, reps }) => ({ kg, reps })), now);
export const noAnswer = (i: ItemLog) => !i.skipped && !i.sets.some((x) => x.done);
