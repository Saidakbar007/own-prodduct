import { useState } from 'react';
import { plural } from '../domain/dates';
import { Icon } from './icons';
import { Photo } from './Photo';
import { sphereIcon } from './sphereIcon';

const C = 179;
/** Луч полной длины: столько дел за 30 дней. Дальше он не растёт, чтобы не гнаться за числом. */
export const FULL = 12;

/** Дела по сферам. Общей оценки человека нет и не будет. */
export function Rays({ data, first }: { data: [name: string, count: number][]; first?: string }) {
  // После урока открываем луч той сферы, где только что сделано дело.
  const [sel, setSel] = useState(() => data.find(([n]) => n === first)?.[0] ?? [...data].sort((a, b) => b[1] - a[1])[0][0]);
  const at = (i: number, r: number) => {
    const a = ((-90 + (i * 360) / data.length) * Math.PI) / 180;
    return [C + r * Math.cos(a), C + r * Math.sin(a)];
  };
  const line = (i: number, to: number) => `M${at(i, 40).join(' ')}L${at(i, to).join(' ')}`;
  const count = data.find(([n]) => n === sel)?.[1] ?? 0;
  return (
    <>
      <section className="rays" aria-label="Дела по сферам за 30 дней">
        <svg aria-hidden="true" viewBox="0 0 358 358" fill="none" strokeWidth="12" strokeLinecap="round">
          {data.map(([n, c], i) => (
            <g key={n}>
              <path className="ray-bg" d={line(i, 126)} />
              {c > 0 && <path className="ray draw" pathLength="1" d={line(i, 40 + (Math.min(c, FULL) * 86) / FULL)} style={{ opacity: n === sel ? 1 : 0.45, animationDelay: `${i * 50}ms` }} />}
            </g>
          ))}
        </svg>
        <b className="rays-n">{count}</b>
        {data.map(([n, c], i) => {
          const [x, y] = at(i, 155);
          return (
            <button type="button" key={n} aria-label={`${n}: ${c}`} aria-pressed={n === sel} onClick={() => setSel(n)} style={{ left: `${(x / 358) * 100}%`, top: `${(y / 358) * 100}%` }}>
              <Icon n={sphereIcon(n)} s={23} />
            </button>
          );
        })}
      </section>
      <a className="deed-link card" href={`#/sphere/${encodeURIComponent(sel)}`}>
        <span className="deed-photo"><Photo name={sel} size="tile" /></span>
        <span><b>{sel}</b><small className="mu">{count ? `${count} ${plural(count, 'дело', 'дела', 'дел')} за 30 дней` : 'Пока без дел. Выбери одно небольшое'}</small></span>
        <Icon n="next" s={20} />
      </a>
      <p className="note">Луч растёт от каждого дела. Короткий луч не ошибка: чем заняться, выбираешь ты.</p>
    </>
  );
}
