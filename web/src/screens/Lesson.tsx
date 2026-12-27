import { useState } from 'react';
import { sphereOf, type KnowledgeCard } from '../content/kb';
import { bySphere, dayKey, markToday, unmarkToday } from '../domain/practices';
import { setState, useStore } from '../domain/store';
import { Icon } from '../ui/icons';
import { DraftBadge, Learn, Screen } from '../ui/kit';
import { Explain } from '../ui/Explain';
import { MemoryGraph } from '../ui/MemoryGraph';
import { Phones } from '../ui/Phones';
import { coverOf, Photo } from '../ui/Photo';
import { FULL } from '../ui/Rays';
import { TakeButton } from '../ui/Practices';
import { back } from '../ui/router';
import { plural } from '../domain/dates';
import { Evidence } from './Knowledge';
import { TIMERS } from './Tools';

const STEPS = 4;
/** К некоторым карточкам есть живой инструмент. */
const TOOLS: Record<string, { to: string; title: string; sub: string }> = {
  'stress-breath': { to: 'tool/breath', title: 'Дышать вместе с кругом', sub: '5 минут' },
  'money-cushion': { to: 'tool/cushion', title: 'Посчитать свой запас', sub: '1 минута' },
};

/** Карточка сферы по шагам: ситуация, почему, что сделать, готово. */
export function Lesson({ c, minor }: { c: KnowledgeCard; minor: boolean }) {
  const { practices } = useStore();
  const [i, setI] = useState(0);
  const sphere = sphereOf(c);
  const min = TIMERS[c.id];
  const tool = TOOLS[c.id] ?? (min ? { to: `tool/timer/${c.id}`, title: 'Включить таймер', sub: `${min} ${plural(min, 'минута', 'минуты', 'минут')}` } : undefined);
  const done = practices.some((p) => p.card === c.id && p.days.includes(dayKey(Date.now())));
  const deeds = bySphere(practices, Date.now()).get(sphere) ?? 0;
  const move = (n: number) => { setI(n); scrollTo(0, 0); };
  const [again, setAgain] = useState(false);
  const finish = () => { setAgain(done); if (!done) setState((s) => ({ practices: markToday(s.practices, c.id, Date.now()) })); move(3); };
  return (
    <Screen className={`lesson${i ? '' : ' on-photo cover'}`}>
      {!i && <Photo name={coverOf(c)} size="hero" />}
      <div className="topbar">
        <button type="button" className="ib" aria-label="Закрыть" onClick={() => back(`sphere/${encodeURIComponent(sphere)}`)}><Icon n="x" /></button>
        <div className="steps" role="img" aria-label={`Шаг ${i + 1} из ${STEPS}`}>{Array.from({ length: STEPS }, (_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
      </div>
      <div className="lesson-body" key={i}>
        {i === 0 && <div className="cover-tx rise"><DraftBadge card={c} /><h1>{c.title}</h1><p>{c.situation}</p></div>}
        {i === 1 && (
          <>
            <div className="head why rise"><h1>Почему так</h1><p>{c.why}</p></div>
            {(c.id === 'study-space' || c.id === 'study-test') && <MemoryGraph />}
            <Evidence c={c} />
          </>
        )}
        {i === 2 && (
          <>
            <h1 className="rise">Что сделать</h1>
            <section className="do rise"><p><Phones text={c.action} /></p></section>
            <Explain c={c} />
            {tool && <Learn icon="clock" sub={tool.sub} title={tool.title} to={tool.to} />}
            {c.dont && <section className="card dont"><Icon n="x" /><p>{c.dont}</p></section>}
            {c.our_advice && <section className="advice"><h2>Наш совет</h2><p>{c.our_advice}</p></section>}
            {minor && c.teen && <section className="advice"><h2>До 18 лет</h2><p>{c.teen}</p></section>}
            {c.doctor && <section className="alert"><Icon n="warn" /><p><Phones text={c.doctor} /></p></section>}
          </>
        )}
        {i === 3 && (
          <div className="lesson-done">
            <svg aria-hidden="true" width="150" height="150" viewBox="0 0 150 150" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle className="base" cx="75" cy="75" r="68" strokeWidth="7" />
              <circle className="on draw" pathLength="1" cx="75" cy="75" r="68" strokeWidth="7" transform="rotate(-90 75 75)" />
              <path className="on draw late" pathLength="1" strokeWidth="10" d="M48 77l19 19 36-40" />
            </svg>
            <h1>{again ? 'Сегодня уже засчитано' : `Луч «${sphere}» стал длиннее`}</h1>
            <div className="ray-row" role="img" aria-label={`Дел за 30 дней: ${deeds}`}>{Array.from({ length: FULL }, (_, k) => <i key={k} className={k < deeds - 1 ? 'on' : k === Math.min(deeds, FULL) - 1 ? (again ? 'on' : 'on new') : ''} />)}</div>
            <p className="mu">{again ? 'Второй раз за день луч не растёт, но польза есть.' : 'Одно дело уже сделано.'} Хочешь закрепить, добавь его в план на каждый день.</p>
            <TakeButton id={c.id} second />
            <button type="button" className="btn-text" onClick={() => { setState((s) => ({ practices: unmarkToday(s.practices, c.id, Date.now()) })); move(2); }}>Ещё не сделано</button>
          </div>
        )}
      </div>
      <div className="bottom lesson-nav">
        {i > 0 && i < 3 && <button type="button" className="btn second" aria-label="Предыдущий шаг" onClick={() => move(i - 1)}><Icon n="back" /></button>}
        {i < 2 && <button type="button" className="btn" onClick={() => move(i + 1)}>{i ? 'Что сделать' : 'Почему так'}</button>}
        {i === 2 && <button type="button" className="btn" onClick={finish}>Сделано</button>}
        {i === 3 && <a className="btn" href={`#/progress/spheres/${encodeURIComponent(sphere)}`}>Посмотреть лучи</a>}
      </div>
    </Screen>
  );
}
