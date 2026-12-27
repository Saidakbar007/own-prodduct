import { useMemo, useState } from 'react';
import { cardOf } from '../content/baza';
import { isTeen, unban } from '../domain/brain';
import { num } from '../domain/dates';
import { setGoal, tryGoal, viewGoals } from '../domain/goals';
import { OWN } from '../domain/programs';
import { title } from '../domain/session';
import { getState, setState, useStore } from '../domain/store';
import type { State } from '../domain/types';
import { Thumb } from '../ui/BodyMap';
import { useToday } from '../ui/now';
import { Icon } from '../ui/icons';
import { NumberField, Screen, Sheet, TopBar } from '../ui/kit';
import { back, go } from '../ui/router';

type Edit = { id: string; name: string; reps: boolean; w: number | null; r: number | null; old: boolean };

/** Цели в упражнениях, например жим лёжа 110 кг на 1. Программа подстраивается под них сама. */
export function Goals() {
  const s = useStore();
  const c = s.brain?.client;
  const now = useToday();
  const [edit, setEdit] = useState<Edit | null>(null);
  const [add, setAdd] = useState(false);
  const [bad, setBad] = useState('');
  const v = useMemo(() => (c?.profile ? viewGoals(c, now) : null), [c, now]);
  if (!v || !c?.state || isTeen(c.profile!)) return (
    <Screen><TopBar onBack={() => back('progress')} /><h1>Цели в упражнениях</h1>
      <p className="lead">{c?.profile && isTeen(c.profile) ? 'До 18 лет цели на рекорд закрыты: сейчас важнее чистая техника.' : 'Цель встраивается в программу. Сначала выбери её.'}</p>
      {!(c?.profile && isTeen(c.profile)) && <div className="bottom"><button type="button" className="btn" onClick={() => go(c?.profile ? 'programs/pick' : 'start/age')}>Выбрать программу</button></div>}</Screen>
  );
  const act = (f: (x: State) => Partial<State>) => {
    if (s.active) { setBad('Сначала закончи начатую тренировку.'); return false; }
    try { setState(f(getState())); setBad(''); return true; } catch (e) { setBad((e as Error).message); return false; }
  };
  const free = v.lifts.filter((l) => !v.goals.some((g) => g.lift === l.id && !g.done));
  const text = (g: { reps: boolean; w: number | null; r: number }) => (g.reps ? `${g.r} раз` : `${num(g.w!)} кг × ${g.r}`);
  return (
    <Screen>
      <TopBar onBack={() => back('progress')} />
      <div className="head"><h1>Цели в упражнениях</h1><p>{c.state.program === OWN ? 'До трёх сразу. Твою программу не меняем, только следим, сколько осталось.' : 'До трёх сразу. Закрепим упражнение в программе, подстроим повторы и покажем путь.'}</p></div>
      {v.goals.map((g) => (
        <section className="card col" key={g.lift}>
          <div className="between"><Thumb id={cardOf(g.lift)} /><span className="grow"><b>{g.name}</b><small className="mu">{g.done ? 'Цель взята' : `Цель: ${text(g)}`}</small></span>
            {!g.done && <button type="button" className="link" onClick={() => { setBad(''); setEdit({ id: g.lift, name: g.name, reps: g.reps, w: g.w, r: g.r, old: true }); }}>Изменить</button>}</div>
          {g.pct !== null && <div className="meter" role="img" aria-label={`${g.name}: пройдено ${g.pct}%`}><i style={{ width: `${Math.max(3, Math.min(100, g.pct))}%` }} /></div>}
          {g.blocked ? <p className="mu">На паузе: {g.blocked}.</p> : <p className="mu">{g.now !== null ? `Сейчас ${g.reps ? `${num(g.now)} раз` : `около ${num(g.now)} кг на один раз`}. ` : ''}{g.pace}</p>}
          {!g.done && g.can_try && <button type="button" className="btn second" onClick={() => act((x) => tryGoal(x, g.trying ? null : g.lift, now))}>{g.trying ? 'Отменить проверку' : 'Проверить на ближайшей тренировке'}</button>}
          {g.trying && <p className="note">Поставим проверку первым упражнением, если в этот день хватит сил. Тяжёлый подход делай со страховкой или упорами.</p>}
        </section>
      ))}
      {!v.goals.length && <p className="lead">Например, жим лёжа 100 кг на 1 или 15 подтягиваний.</p>}
      {bad && !edit && <p className="note" role="alert">{bad}</p>}
      <button type="button" className="btn" onClick={() => setAdd(true)}>Добавить цель</button>
      <a className="learn plain" href="#/peak"><Icon n="gym" s={26} /><span><small>Жим, присед или тяга к выбранному дню</small><b>{s.peak ? 'Моя подготовка к рекорду' : 'Подготовка к рекорду'}</b></span><Icon n="next" s={20} /></a>
      {c.state.banned.length > 0 && (
        <section className="card col">
          <h2>Убрали из-за боли</h2>
          {c.state.banned.map((x) => <div className="between" key={x}><Thumb id={cardOf(x)} /><span className="grow">{title(cardOf(x))}</span><button type="button" className="link" onClick={() => act((y) => unban(y, x))}>Вернуть</button></div>)}
          <p className="note">Возвращай через несколько недель без боли. Упражнение снова появится в заменах, начни с лёгкого подхода.</p>
        </section>
      )}
      {add && (
        <Sheet title="Новая цель" onClose={() => setAdd(false)}>
          <h2>В каком упражнении?</h2>
          <div className="rows">{free.map((l) => (
            <button type="button" className="row-link" key={l.id} disabled={!!l.blocked} onClick={() => { setAdd(false); setBad(''); setEdit({ id: l.id, name: l.name, reps: l.reps, w: null, r: l.reps ? null : 1, old: false }); }}>
              <Thumb id={cardOf(l.id)} /><span>{l.name}{l.blocked && <small className="mu">Пока нельзя: {l.blocked}</small>}</span>{!l.blocked && <Icon n="next" s={18} />}
            </button>
          ))}</div>
          <button type="button" className="btn-text" onClick={() => setAdd(false)}>Закрыть</button>
        </Sheet>
      )}
      {edit && (
        <Sheet title={edit.name} onClose={() => setEdit(null)}>
          <h2>{edit.name}</h2>
          <div className="lift"><span>Цель</span>
            {!edit.reps && <NumberField label="Вес, кг" placeholder="кг" value={edit.w} onClear={() => setEdit((x) => x && { ...x, w: null })} onChange={(w) => setEdit((x) => x && { ...x, w: w || null })} />}
            <NumberField label="Повторы" placeholder="раз" value={edit.r} onClear={() => setEdit((x) => x && { ...x, r: null })} onChange={(r) => setEdit((x) => x && { ...x, r: Math.round(r) || null })} /></div>
          {bad && <p className="note" role="alert">{bad}</p>}
          <button type="button" className="btn" disabled={!edit.r || (!edit.reps && !edit.w)} onClick={() => { if (act((x) => setGoal(x, edit.id, { w: edit.reps ? null : edit.w, r: edit.r }, now))) setEdit(null); }}>Сохранить</button>
          {edit.old && <button type="button" className="btn-text" onClick={() => { if (act((x) => setGoal(x, edit.id, null, now))) setEdit(null); }}>Убрать цель</button>}
        </Sheet>
      )}
    </Screen>
  );
}
