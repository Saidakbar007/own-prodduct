import { WEEKDAYS } from '../domain/dates';
import type { Item, Life } from '../domain/spheres/types';
import { busyOf, DAY, type Train } from '../domain/spheres/week';

const NAME = { sleep: 'сон', study: 'учёба', work: 'работа', ride: 'дорога', train: 'тренировка' } as const;
/** Неделя столбиками: чем занят человек и куда встали дела. */
export function WeekGrid({ life, train, items, today }: { life: Life; train: Train | null; items: Item[]; today?: number }) {
  const busy = busyOf(life, train);
  // Ночь по краям обрезаем: рисуем с пяти утра до часа ночи.
  const from = 5 * 60, to = 25 * 60;
  const pct = (m: number) => `${((Math.min(to, Math.max(from, m)) - from) / (to - from)) * 100}%`;
  const kinds = [...new Set(busy.map((b) => b.kind))];
  return (
    <div className="wg">
      <div className="wg-days" role="img" aria-label={`Неделя: ${kinds.map((k) => NAME[k]).join(', ')}. Дел: ${items.length}.`}>
        {WEEKDAYS.map((t, d) => (
          <div key={t}><small className={d === today ? 'on' : ''}>{t}</small>
            <div className="wg-col">
              {busy.map((b) => ({ kind: b.kind, a: b.from - d * DAY, z: b.to - d * DAY })).filter((b) => b.z > from && b.a < to).map((b) => (
                <i key={`${b.kind}${b.a}`} className={b.kind} style={{ top: pct(b.a), height: `calc(${pct(b.z)} - ${pct(b.a)})` }} />
              ))}
              {items.filter((i) => i.day === d && i.at !== null).map((i, n) => <b key={i.id} style={{ top: pct(i.at!), '--i': d + n } as React.CSSProperties} />)}
            </div>
          </div>
        ))}
      </div>
      <p className="wg-legend" aria-hidden="true">{kinds.map((k) => <span key={k}><i className={k} />{NAME[k]}</span>)}{items.length > 0 && <span><b />твои дела</span>}</p>
    </div>
  );
}
