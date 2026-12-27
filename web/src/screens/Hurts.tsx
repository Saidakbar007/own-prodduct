import { EX } from '@baza/brain';
import { useState } from 'react';
import { cardOf } from '../content/baza';
import { CARE, CARE_SOURCES, LONG_TEXT, PLACE, RED_TEXT, WORSE_TEXT } from '../content/injury';
import { canTrain } from '../domain/levels';
import { fmtDay, plural } from '../domain/dates';
import { answerHurt, doctorAllowed, hurtDays, protect, SEE_DOCTOR_DAYS, type HurtAnswer } from '../domain/hurts';
import { title } from '../domain/session';
import { getState, setState, useStore } from '../domain/store';
import type { Hurt } from '../domain/types';
import { Icon } from '../ui/icons';
import { Screen, TopBar } from '../ui/kit';
import { useToday } from '../ui/now';
import { PainSheet } from '../ui/Pain';
import { Calls } from '../ui/Phones';
import { back } from '../ui/router';

const names = (list: Hurt[]) => list.map((h) => PLACE[h.place].name.toLowerCase()).join(', ');
/** На главном экране: что бережём сейчас. */
export function HurtsCard({ list }: { list: Hurt[] }) {
  if (!list.length) return null;
  const stop = list.some((h) => h.kind === 'stop');
  return <a className="learn plain" href="#/hurts"><Icon n="warn" s={26} /><span><small>{stop ? 'Сначала к врачу' : list.every((h) => h.place === 'other') ? 'Спросим перед тренировкой' : 'Упражнения подобраны без нагрузки сюда'}</small><b>Бережём: {names(list)}</b></span><Icon n="next" s={20} /></a>;
}

/** Замены из-за больного места: было и стало. */
export function Replaced({ h }: { h: Hurt }) {
  const rows = h.was.map((w) => ({ from: title(cardOf((w.item as { ex: string }).ex)), to: w.to && EX[w.to] ? title(cardOf(w.to)) : null }));
  const uniq = rows.filter((r, k) => rows.findIndex((x) => x.from === r.from && x.to === r.to) === k);
  if (!uniq.length) return null;
  return <ul className="swaps">{uniq.map((r) => <li key={`${r.from}${r.to}`}><s>{r.from}</s> {r.to ? <b>{r.to}</b> : <span className="mu">убрали, замены нет</span>}</li>)}</ul>;
}

/** Больные места: как дела, что заменили, когда к врачу. */
export function Hurts() {
  const s = useStore();
  const now = useToday();
  const [add, setAdd] = useState(false);
  const [msg, setMsg] = useState('');
  const act = (f: (x: typeof s) => Partial<typeof s>, ok = '') => { try { setState(f(getState())); setMsg(ok); } catch (e) { setMsg((e as Error).message); } };
  const say = (h: Hurt, a: HurtAnswer) => act((x) => answerHurt(x, h.place, a, Date.now()), a === 'gone' ? `${PLACE[h.place].name}: возвращаем прежние упражнения с меньшим весом.` : 'Записали.');
  return (
    <Screen>
      <TopBar onBack={() => back('')} />
      <div className="head"><h1>Больные места</h1><p>Диагнозов не ставим. Убираем из плана то, что нагружает больное место, и возвращаем, когда пройдёт.</p></div>
      {s.active && <p className="note">Идёт тренировка: изменить можно после неё.</p>}
      {s.hurts.map((h) => {
        const n = hurtDays(h, now);
        return (
          <section className="card col" key={h.place} aria-label={PLACE[h.place].name}>
            <div><h2>{PLACE[h.place].name}</h2><p className="mu">Бережём с {fmtDay(new Date(`${h.since}T12:00`).getTime())}{n ? `, ${n} ${plural(n, 'день', 'дня', 'дней')}` : ''}</p></div>
            {h.kind === 'stop' ? <><div className="alert"><Icon n="warn" /><p>{RED_TEXT}</p></div><Calls list={['103', '112']} /></> : h.worse ? <p className="alert"><Icon n="warn" />{WORSE_TEXT}</p> : n >= SEE_DOCTOR_DAYS ? <p className="alert"><Icon n="warn" />{LONG_TEXT}</p> : null}
            <Replaced h={h} />
            {!h.was.length && h.place !== 'other' && <p className="mu">В плане нет упражнений, которые сильно нагружают это место.</p>}
            {h.place === 'other' && <p className="mu">По этому месту замены сами не подбираем. Больно в упражнении: нажми «Больно» и замени его.</p>}
            <p className="mu">{PLACE[h.place].doctor} <a className="source" href={PLACE[h.place].url} target="_blank" rel="noreferrer">Источник: NHS</a></p>
            {h.kind === 'stop'
              ? <button type="button" className="btn second" disabled={!!s.active} onClick={() => act((x) => doctorAllowed(x, h.place, Date.now()), 'Тренироваться можно. Место бережём дальше.')}>Врач осмотрел и разрешил тренировки</button>
              : <fieldset className="chips"><legend>Как сейчас?</legend><div>{([['gone', 'Прошло'], ['better', 'Лучше'], ['same', 'Так же'], ['worse', 'Хуже']] as const).map(([v, t]) => <button type="button" key={v} disabled={!!s.active} onClick={() => say(h, v)}>{t}</button>)}</div></fieldset>}
          </section>
        );
      })}
      {!s.hurts.length && <p className="lead">Сейчас ничего не бережём.</p>}
      <p className="note" role="status">{msg}</p>
      {canTrain(s.profile) && !!s.brain?.client.profile && <button type="button" className="btn" disabled={!!s.active} onClick={() => setAdd(true)}>Что-то болит</button>}
      <section className="col">
        <h2>Как тренироваться с болью</h2>
        <span className="draft">Черновик: врач не проверял</span>
        {CARE.map(([t, d]) => <div className="legal" key={t}><h3>{t}</h3><p>{d}</p></div>)}
        {CARE_SOURCES.map(([t, url]) => <a className="source" key={url} href={url} target="_blank" rel="noreferrer">{t}</a>)}
      </section>
      {add && <PainSheet place={null} needPlace onClose={() => setAdd(false)} onSave={(p) => { setAdd(false); if (p.place) act((x) => protect(x, p.place!, p.kind, Date.now()), 'План изменили.'); }} />}
    </Screen>
  );
}
