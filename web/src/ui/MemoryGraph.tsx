import { useState } from 'react';
import { plural } from '../domain/dates';

const W = 326;
const H = 176;
const TIMES = [0, 1, 3, 7];
const FADE = [0.55, 0.22, 0.1, 0.045];
const LABELS = ['сейчас', 'завтра', '3 дня', 'неделя'];
const x = (t: number) => (t / 14) ** 0.6 * W;

/** Кривая забывания после r повторений. Это схема: форма верная по смыслу, числа условные. */
function curve(r: number): string {
  const ts = TIMES.slice(0, r + 1);
  const pts = ts.flatMap((t0, j) => {
    const t1 = ts[j + 1] ?? 14;
    return Array.from({ length: 41 }, (_, q) => {
      const t = t0 + (t1 - t0) * (q / 40) ** 1.6;
      return `${x(t).toFixed(1)} ${(14 + 0.88 * (1 - Math.exp(-FADE[j] * (t - t0))) * (H - 28)).toFixed(1)}`;
    });
  });
  return `M${pts.join('L')}`;
}

export function MemoryGraph() {
  const [r, setR] = useState(0);
  return (
    <section className="card col">
      <div className="between"><small className="mu">Сколько помнишь</small><small className="mark">{r ? `${r} ${plural(r, 'повторение', 'повторения', 'повторений')}` : 'без повторений'}</small></div>
      <svg className="memory" role="img" aria-label={`Схема: память после ${r} повторений`} viewBox={`-4 0 ${W + 8} ${H + 26}`} fill="none">
        {TIMES.slice(1).map((t, j) => <path key={t} className={j < r ? 'on' : 'base'} strokeWidth="1.5" strokeDasharray="3 5" d={`M${x(t)} 10V${H}`} />)}
        <path className="base" strokeWidth="2" d={`M0 ${H}H${W}`} />
        <path className="plain" strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" d={curve(0)} />
        {r > 0 && <path key={r} className="on draw" pathLength="1" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" d={curve(r)} />}
        {TIMES.map((t, j) => <text key={t} x={x(t)} y={H + 20} textAnchor={j ? 'middle' : 'start'}>{LABELS[j]}</text>)}
      </svg>
      <button type="button" className="btn second" onClick={() => setR((r + 1) % 4)}>{r < 3 ? 'Вспомнить ещё раз' : 'Начать сначала'}</button>
      <p className="note">Это схема, а не точные числа. Пунктир: что будет без повторений.</p>
    </section>
  );
}
