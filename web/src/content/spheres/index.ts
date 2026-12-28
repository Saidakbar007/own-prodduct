import { kb, type Source } from '../kb';
import type { Pack, Packs, SphereId } from '../../domain/spheres/types';

/** Готовые сферы. Остальные скрыты и живут прежними карточками: переключатель один на всё приложение. */
export const READY: SphereId[] = ['study', 'money', 'talk', 'calm', 'career', 'character'];
const files = import.meta.glob<{ default: unknown }>('./*/{methods,programs,sources,gauge}.json');
const read = async (id: SphereId, f: string) => (await files[`./${id}/${f}.json`]()).default;
const loaded: Packs = {};
/** Методы загружаем только для выбранных сфер. Уже загруженные берём сразу. */
export async function loadPacks(ids: SphereId[]): Promise<Packs> {
  await Promise.all(ids.filter((id) => READY.includes(id) && !loaded[id]).map(async (id) => { const [methods, programs, sources, gauge] = await Promise.all(['methods', 'programs', 'sources', 'gauge'].map((f) => read(id, f))); loaded[id] = { id, methods, programs, sources, gauge } as Pack; }));
  return packsNow(ids)!;
}
export const packsNow = (ids: SphereId[]): Packs | null => (ids.every((id) => loaded[id] || !READY.includes(id)) ? Object.fromEntries(ids.flatMap((id) => (loaded[id] ? [[id, loaded[id]]] : []))) : null);
/** Источник метода: общий из базы знаний или свой у сферы. */
export const sourceOf = (p: Pack, id: string): Source | undefined => p.sources[id] ?? kb.sources[id];
