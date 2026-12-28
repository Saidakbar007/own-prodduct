import { useEffect, useState } from 'react';
import { MONEY_NOTE } from '../content/spheres/help';
import { sourceOf } from '../content/spheres';
import { weekday } from '../domain/dates';
import { because, budget, fail, mark, markOf, placeWeek, replace, whenText } from '../domain/spheres/engine';
import { ctxOf, sphereName, sphereOfMethod } from '../domain/spheres/person';
import { SPHERE_IDS, type Level } from '../domain/spheres/types';
import { useStore } from '../domain/store';
import { Icon } from '../ui/icons';
import { Screen, Sheet, TopBar } from '../ui/kit';
import { useToday } from '../ui/now';
import { Photo, PhotoCredit } from '../ui/Photo';
import { back, go } from '../ui/router';
import { primeSound, signal, useWakeLock } from '../ui/signal';
import { update, usePacks, useSpheres } from '../ui/useSpheres';
import { daysText } from './Week';

/** Тренажёры, которые уже есть. */
const TOOLS: Record<string, string> = { exam: 'exam', cushion: 'tool/cushion' };
const TOOL_NAME: Record<string, string> = { exam: 'Экзамен сегодня', cushion: 'Запас жизни' };
const LEVEL = ['Легче', 'Обычно', 'Сложнее'];
/** Одно дело: действие крупно, время и честный ответ. Объяснения открываются отдельно. */
export function MethodScreen({ id }: { id: string }) {
  const now = useToday();
  const s = useStore();
  const x = useSpheres(now);
  const sphere = sphereOfMethod(id);
  const packs = usePacks(SPHERE_IDS.includes(sphere) ? [sphere] : []);
  const m = packs?.[sphere]?.methods.find((y) => y.id === id);
  const sp = s.spheres;
  const run = sp?.runs.find((r) => r.id === id);
  const item = x?.sp.today?.items.find((i) => i.id === id);
  const [pick, setPick] = useState<Level | null>(null);
  const [why, setWhy] = useState(false);
  const [ask, setAsk] = useState(false);
  const [said, setSaid] = useState('');
  if (!packs) return <Screen><TopBar /><h1>Открываем</h1></Screen>;
  const age = ctxOf(s, packs).age;
  if (!m || age < m.min_age) return <Screen><TopBar /><h1>Метод недоступен</h1></Screen>;
  const level = pick ?? item?.level ?? run?.level ?? 0;
  const l = m.levels[level];
  const done = !!x && !!run && markOf(x.sp, id, x.day) === 'done';
  const event = m.moments[0] === 'event';
  const week = x && run ? placeWeek(x.sp, x.ctx).filter((i) => i.id === id) : [];
  const finish = () => {
    if (!x || !run) return;
    const { day } = x;
    if (done) { update((q) => mark(q, id, day, null)); return; }
    // Сделал в день, где дела не было: оно всё равно встаёт в сегодняшний список.
    update((q) => { const y = mark(q, id, day, 'done'); return item || event || !y.today ? y : { ...y, today: { ...y.today, items: [...y.today.items, { id, sphere, level, min: l.min, day: weekday(now), at: null, moment: m.moments[0] }] } }; });
    back('');
  };
  const bad = (r: 'hard' | 'time') => { if (!x) return; const [next, text] = fail(x.sp, x.ctx, id, x.day, r); update(() => next); setAsk(false); setSaid(text ?? (r === 'time' ? 'Понял. Не хватит времени ещё раз, поищем другой момент.' : 'Бывает. Не выйдет ещё раз, сделаем легче.')); };
  const other = () => { if (!x) return; const [next, text] = replace(x.sp, x.ctx, id, x.day); update(() => next); setAsk(false); setSaid(text); };
  return (
    <main className="screen method">
      <section className="method-top on-photo">
        <Photo name={m.photo} size="hero" />
        <TopBar onBack={() => back('')}><small>{event ? m.trigger : item && sp ? whenText(item, sp.life) : sphereName(sphere)}</small></TopBar>
        <h1>{m.title}</h1>
      </section>
      <p className="method-do">{l.do}</p>
      <p className="lead"><Icon n="check" s={18} /> Готово, когда: {l.end[0].toLowerCase() + l.end.slice(1)}</p>
      <fieldset className="chips three"><legend className="sr">Сложность</legend><div>{m.levels.map((y, i) => <button type="button" key={y.do} aria-pressed={i === level} disabled={!!sp && y.min > Math.max(budget(sp.life), item?.min ?? 0)} onClick={() => setPick(i as Level)}>{LEVEL[i]}<small>{y.min} мин</small></button>)}</div></fieldset>
      {m.tool && TOOLS[m.tool] && sp ? <a className="learn plain" href={`#/${TOOLS[m.tool]}`}><Icon n="play" s={26} /><span><small>Тренажёр</small><b>{TOOL_NAME[m.tool]}</b></span><Icon n="next" s={20} /></a> : <Clock key={`${level}`} min={l.min} />}
      {said && <p className="note" role="status">{said}</p>}
      <button type="button" className="learn" onClick={() => setWhy(true)}><Icon n="know" s={26} /><span><small>Уровень доказательств: {m.evidence_level}</small><b>Почему это работает</b></span><Icon n="next" s={20} /></button>
      {week.length > 0 && <p className="note">В плане: {daysText(week)}. {x && because(m, x.sp, x.ctx, x.day, week[0].moment)}</p>}
      <div className="bottom">
        {run ? <><button type="button" className={`btn${done ? ' second' : ''}`} onClick={finish}>{done ? <><Icon n="check" s={20} />Сделано. Отменить</> : 'Готово'}</button>{!done && <button type="button" className="btn-text" onClick={() => setAsk(true)}>Не сейчас</button>}</>
          : <button type="button" className="btn" onClick={() => back(`path/${sphere}`)}>Понятно</button>}
      </div>
      {why && (
        <Sheet title="Почему это работает" onClose={() => setWhy(false)}>
          <h2>Почему это работает</h2>
          <p>{m.why}</p>
          <span className="draft">Черновик: специалист ещё не проверял</span>
          <p className="mu">Что считаем: {m.measure[0].toLowerCase() + m.measure.slice(1)}.</p>
          {m.sources.map((k) => { const y = sourceOf(packs[sphere]!, k); return y && <a className="source" key={k} href={y.url} target="_blank" rel="noreferrer">{y.title}</a>; })}
          {!m.sources.length && <p className="note">Это наш совет: исследований именно про него мы не нашли.</p>}
          {m.card && <button type="button" className="btn second" onClick={() => { setWhy(false); go(`card/${m.card}`); }}>Подробнее в карточке</button>}
          {sphere === 'money' && <p className="note">{MONEY_NOTE}</p>}
          <PhotoCredit name={m.photo} />
          <button type="button" className="btn-text" onClick={() => setWhy(false)}>Закрыть</button>
        </Sheet>
      )}
      {ask && (
        <Sheet title="Что помешало" onClose={() => setAsk(false)}>
          <h2>Что помешало?</h2>
          <button type="button" className="option" onClick={() => bad('time')}><span className="option-tx"><b>Нет времени</b><small>Поищем другой момент или сделаем короче</small></span></button>
          <button type="button" className="option" onClick={() => bad('hard')}><span className="option-tx"><b>Не получилось</b><small>Два раза подряд, и сделаем легче</small></span></button>
          <button type="button" className="option" onClick={other}><span className="option-tx"><b>Не нравится</b><small>Заменим сразу</small></span></button>
          <button type="button" className="btn-text" onClick={() => setAsk(false)}>Сделаю позже</button>
        </Sheet>
      )}
    </main>
  );
}

/** Таймер по часам: телефон могли заблокировать. Закончился, но «Готово» нажимает сам человек. */
export function Clock({ min }: { min: number }) {
  const [until, setUntil] = useState<number | null>(null);
  const [left, setLeft] = useState(min * 60);
  useWakeLock();
  useEffect(() => {
    if (until === null) return;
    const t = setInterval(() => { const n = Math.max(0, Math.ceil((until - Date.now()) / 1000)); setLeft(n); if (!n) { setUntil(null); signal(); } }, 250);
    return () => clearInterval(t);
  }, [until]);
  const on = until !== null;
  return (
    <div className="card clock">
      <b role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b>
      <button type="button" className="btn-s up" onClick={() => { primeSound(); if (on) setUntil(null); else { const n = left || min * 60; setLeft(n); setUntil(Date.now() + n * 1000); } }}><Icon n={on ? 'pause' : 'play'} s={20} />{on ? 'Пауза' : left === 0 ? 'Ещё раз' : left < min * 60 ? 'Дальше' : 'Таймер'}</button>
    </div>
  );
}
