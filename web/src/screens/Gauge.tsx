import { useState } from 'react';
import { cycleDone, gaugesOf, saveGauge } from '../domain/spheres/gauge';
import type { SphereId } from '../domain/spheres/types';
import { useStore } from '../domain/store';
import { NumberField, Screen, TopBar } from '../ui/kit';
import { useToday } from '../ui/now';
import { back, go } from '../ui/router';
import { update, useSpheres } from '../ui/useSpheres';

/** Первый замер. Каждую строку можно оставить пустой. */
export function GaugeScreen({ id }: { id: string }) {
  const s = useStore();
  const x = useSpheres(useToday());
  const [v, set] = useState<Record<string, number | null>>({});
  if (!s.spheres) { queueMicrotask(() => go('', true)); return null; }
  const second = !!x && cycleDone(x.sp, x.day);
  const list = x ? gaugesOf(x.sp, x.ctx.packs, id as SphereId) : [];
  const done = (skip: boolean) => { if (!x) return; update((q) => saveGauge(q, id as SphereId, x.day, Object.fromEntries(list.map((g) => [g.id, skip ? null : v[g.id] ?? null])))); if (second) back('proof'); else back(''); };
  return (
    <Screen className="onb">
      <TopBar onBack={() => back('')} />
      <div className="head"><h1>{second ? 'Как сейчас' : 'С чего начинаем'}</h1><p>{second ? 'Ответь честно, как есть сегодня.' : 'Ответь примерно. Через 4 недели спросим то же самое и сравним.'}</p></div>
      {list.map((g) => (
        <section className="card col" key={g.id}>
          <h2>{g.t}</h2>
          {g.type === 'scale'
            ? <fieldset className="scale morning"><legend className="sr">{g.t}</legend><div>{Array.from({ length: g.max }, (_, i) => i + 1).map((n) => <button type="button" key={n} aria-pressed={v[g.id] === n} onClick={() => set({ ...v, [g.id]: n })}>{n}</button>)}</div></fieldset>
            : <div className="field gauge"><NumberField label={g.t} value={v[g.id] ?? null} max={g.max} onChange={(n) => set({ ...v, [g.id]: n })} onClear={() => set({ ...v, [g.id]: null })} />{g.unit && <span className="mu">{g.unit}</span>}</div>}
        </section>
      ))}
      <div className="bottom"><button type="button" className="btn" disabled={!list.some((g) => v[g.id] !== undefined && v[g.id] !== null)} onClick={() => done(false)}>Запомнить</button><button type="button" className="btn-text" onClick={() => done(true)}>Не хочу измерять</button></div>
    </Screen>
  );
}
