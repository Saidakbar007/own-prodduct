import { kb, type Source } from '../kb';
import type { Pack, Packs, SphereId } from '../../domain/spheres/types';

/** Готовые сферы. Остальные скрыты и живут прежними карточками: переключатель один на всё приложение. */
export const READY: SphereId[] = ['study'];
const load: Partial<Record<SphereId, () => Promise<unknown[]>>> = {
  study: () => Promise.all([import('./study/methods.json'), import('./study/programs.json'), import('./study/sources.json'), import('./study/gauge.json')]).then((x) => x.map((m) => m.default)),
};
const loaded: Packs = {};
/** Методы загружаем только для выбранных сфер. Уже загруженные берём сразу. */
export async function loadPacks(ids: SphereId[]): Promise<Packs> {
  await Promise.all(ids.filter((id) => READY.includes(id) && !loaded[id]).map(async (id) => { const [methods, programs, sources, gauge] = await load[id]!(); loaded[id] = { id, methods, programs, sources, gauge } as Pack; }));
  return packsNow(ids)!;
}
export const packsNow = (ids: SphereId[]): Packs | null => (ids.every((id) => loaded[id] || !READY.includes(id)) ? Object.fromEntries(ids.flatMap((id) => (loaded[id] ? [[id, loaded[id]]] : []))) : null);
/** Источник метода: общий из базы знаний или свой у сферы. */
export const sourceOf = (p: Pack, id: string): Source | undefined => p.sources[id] ?? kb.sources[id];
