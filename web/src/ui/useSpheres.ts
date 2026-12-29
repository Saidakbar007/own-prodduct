import { useEffect, useMemo, useState } from 'react';
import { loadPacks, packsNow } from '../content/spheres';
import { dayNow, open } from '../domain/spheres/engine';
import { ctxOf } from '../domain/spheres/person';
import type { Packs, SphereId } from '../domain/spheres/types';
import { getState, setState, useStore } from '../domain/store';

/** Методы сфер: пока файл загружается, null. */
export function usePacks(ids: SphereId[]): Packs | null {
  const key = ids.join();
  const [, tick] = useState(0);
  useEffect(() => { let live = true; void loadPacks(key ? key.split(',') as SphereId[] : []).then(() => live && tick((n) => n + 1)); return () => { live = false; }; }, [key]);
  return packsNow(ids);
}
/** План сфер на сегодня: открывает новый день сам. null, пока плана нет или он загружается. */
export function useSpheres(now: number) {
  const s = useStore();
  // До 14 лет план не показываем: возраст могли сменить, а записи не стираем.
  const sp = s.profile?.age === 'u14' ? null : s.spheres;
  const packs = usePacks(sp ? [sp.life.main, ...sp.life.more] : []);
  const ctx = useMemo(() => (packs ? ctxOf(s, packs) : null), [s, packs]);
  const day = dayNow(sp, now);
  const ready = !!sp && !!ctx && sp.today?.day === day;
  useEffect(() => {
    if (!sp || !ctx || ready) return;
    const next = open(sp, ctx, day);
    if (next !== sp) setState({ spheres: next });
  }, [sp, ctx, ready, day]);
  return sp && ctx && sp.today ? { sp, ctx, day } : null;
}
export const update = (f: (sp: NonNullable<ReturnType<typeof getState>['spheres']>) => NonNullable<ReturnType<typeof getState>['spheres']>) => setState((s) => (s.spheres ? { spheres: f(s.spheres) } : {}));
