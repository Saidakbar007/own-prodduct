import { useEffect, useState } from 'react';
import tool from '../content/spheres/calm/tool.json';
import { markTool } from '../domain/spheres/engine';
import { Icon } from '../ui/icons';
import { useToday } from '../ui/now';
import { back } from '../ui/router';
import { useWakeLock } from '../ui/signal';
import { update, useSpheres } from '../ui/useSpheres';

const LEVELS = ['Коротко', 'Обычно', 'Подольше'];
const IN = 4, OUT = 6, BREATH = 120;
/** Шаги с дыханием и сном стоят в конце, остальные в порядке базы. */
const plan = (level: number) => { const list = tool.items.filter((x) => x.level <= level); const tail = (t: string) => (/^Ляг/.test(t) ? 1 : /пока не усн/.test(t) ? 2 : 0); return [...list].sort((a, b) => tail(a.t) - tail(b.t)); };

/** «Отбой»: вечерний порядок по одному шагу на тусклом экране. */
export function LightsOut() {
  const x = useSpheres(useToday());
  const [level, setLevel] = useState<number | null>(null);
  const [n, setN] = useState(0);
  const list = level === null ? [] : plan(level);
  const end = level !== null && n >= list.length;
  useWakeLock();
  const next = () => { if (n + 1 >= list.length && x) update((y) => markTool(y, x.ctx, x.day, 'lightsout')); setN(n + 1); };
  return (
    <main className="night">
      <button type="button" className="ib" aria-label="Закрыть" onClick={() => back('path/calm')}><Icon n="x" /></button>
      <div className="night-mid" aria-live="polite">
        {level === null ? <><h1>Отбой</h1><p>Экран тусклый, спешить некуда. Сколько шагов сегодня?</p></>
          : end ? <><h1>Спокойной ночи</h1><p>Положи телефон. Не уснёшь минут за двадцать: встань, посиди в полумраке и ляг, когда захочется спать.</p></>
            : <><small>{n + 1} из {list.length}</small><h1 key={n} className="rise">{list[n].t}</h1>{/дыши/.test(list[n].t) && <Inhale key={`b${n}`} />}</>}
      </div>
      <div className="col">
        {level === null ? LEVELS.map((t, i) => <button type="button" className="btn second" key={t} onClick={() => setLevel(i)}>{t}, {plan(i).length} шагов</button>)
          : end ? <button type="button" className="btn second" onClick={() => back('')}>Закрыть</button>
            : <><button type="button" className="btn second" onClick={next}>{n + 1 === list.length ? 'Закончить' : 'Дальше'}</button><button type="button" className="btn-text" onClick={next}>Пропустить шаг</button></>}
      </div>
    </main>
  );
}

/** Вдох на 4, выдох на 6. Короткая вибрация на смене, чтобы не смотреть на экран. */
function Inhale() {
  const [start, setStart] = useState<number | null>(null);
  const [sec, setSec] = useState(0);
  useEffect(() => { if (start === null) return; const t = setInterval(() => setSec(Math.min(BREATH, Math.floor((Date.now() - start) / 1000))), 200); return () => clearInterval(t); }, [start]);
  const inhale = sec % (IN + OUT) < IN;
  const on = start !== null && sec < BREATH;
  useEffect(() => { if (on) navigator.vibrate?.(inhale ? 60 : 25); }, [on, inhale]);
  if (start === null) return <button type="button" className="btn-s up" onClick={() => setStart(Date.now())}>Дышать вместе, 2 мин</button>;
  return <div className="night-breath" style={{ '--sc': on ? (inhale ? 1 : 0.6) : 0.8, '--dur': `${inhale ? IN : OUT}s` } as React.CSSProperties}><i /><b>{on ? (inhale ? 'Вдох' : 'Выдох') : 'Хорошо'}</b><small>Закружилась голова: дыши как обычно</small></div>;
}
