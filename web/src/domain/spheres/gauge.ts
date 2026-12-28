/** Замер в первый день и через 4 недели: честное «было и стало». */
import { spheresOf } from './engine';
import type { Packs, SphereId, SpheresState } from './types';

/** Сфера, где первого замера ещё нет. Пропущенный второй раз не спрашиваем. */
export const needsGauge = (s: SpheresState, packs: Packs): SphereId | undefined =>
  spheresOf(s, packs).find((id) => packs[id]!.gauge.some((g) => !s.gauges.some((x) => x.sphere === id && x.id === g.id)));
export const saveGauge = (s: SpheresState, sphere: SphereId, day: string, v: Record<string, number | null>): SpheresState => ({
  ...s, gauges: [...s.gauges.filter((x) => !(x.sphere === sphere && x.day === day)), ...Object.entries(v).map(([id, n]) => ({ sphere, id, day, v: n }))],
});
