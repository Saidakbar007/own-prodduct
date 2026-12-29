import { EX, weighted } from '@baza/brain';
import { useMemo, useState } from 'react';
import { brainOf, cardOf } from '../content/baza';
import { isTeen, ownChoice, ownGoing, ownNow, ownWarnings, startOwn } from '../domain/brain';
import { plural, setsText } from '../domain/dates';
import { position, title } from '../domain/session';
import { getState, setState, useStore } from '../domain/store';
import type { OwnItem, OwnProgram } from '../domain/types';
import { Thumb } from '../ui/BodyMap';
import { Icon } from '../ui/icons';
import { Screen, Sheet, Stepper, TopBar } from '../ui/kit';
import { back, go } from '../ui/router';
import { ExerciseList } from './Exercises';

const KEY = 'newlife-own';
const MAX_DAYS = 6, MAX_ITEMS = 12;
const blank = (n: number) => ({ name: `День ${n}`, items: [] as OwnItem[] });

/** Первый свободный номер: после удаления дня двух «День 2» не будет. */
const free = (o: OwnProgram) => { let n = o.days.length + 1; const names = new Set(o.days.map((d) => d.name.trim())); while (names.has(`День ${n}`)) n++; return n; };

const newItem = (ex: string): OwnItem => {
  const e = EX[ex];
  return { ex, sets: 3, lo: e.lo, hi: e.hi, rest: weighted(e) ? 120 : 75, kg: null };
};

function first(): OwnProgram {
  const now = ownNow(getState().brain);
  try {
    const x = sessionStorage.getItem(KEY);
    if (x) {
      const { at, ...o } = JSON.parse(x) as OwnProgram & { at?: number };
      if (at === getState().workouts.length || !now) return o;
      // Пока черновик лежал, прошла тренировка: веса берём свежие, остальное из черновика.
      return { ...o, days: o.days.map((d, k) => ({ ...d, items: d.items.map((i) => ({ ...i, kg: now.days[k]?.items.find((q) => q.ex === i.ex)?.kg ?? i.kg })) })) };
    }
  } catch { /* черновик не прочитался */ }
  return now ?? { name: 'Моя программа', days: [blank(1), blank(2)] };
}

/** Своя программа: дни, упражнения, подходы, повторы, отдых и вес. Дальше вес растёт по тем же правилам. */
export function Own() {
  const s = useStore();
  const p = s.brain?.client.profile;
  const [o, setO] = useState<OwnProgram>(first);
  const [add, setAdd] = useState<number | null>(null);
  const [edit, setEdit] = useState<[number, number] | null>(null);
  const [bad, setBad] = useState('');
  const choice = useMemo(() => (p ? new Set(ownChoice(p).map((e) => e.id)) : new Set<string>()), [p]);
  const save = (x: OwnProgram) => {
    setO(x);
    try { sessionStorage.setItem(KEY, JSON.stringify({ ...x, at: getState().workouts.length })); } catch { /* приватный режим */ }
  };
  if (!p || isTeen(p)) return (
    <Screen><TopBar onBack={() => back('programs')} /><h1>Своя программа</h1>
      <p className="lead">{p ? 'До 18 лет открыты только начальные программы.' : 'Сначала ответь на вопросы: по ним проверим, что упражнения тебе подходят.'}</p>
      {!p && <div className="bottom"><button type="button" className="btn" onClick={() => go('start/age')}>Ответить на вопросы</button></div>}</Screen>
  );
  const day = (d: number, f: (x: OwnProgram['days'][number]) => OwnProgram['days'][number]) => save({ ...o, days: o.days.map((x, i) => (i === d ? f(x) : x)) });
  const item = (d: number, k: number, v: Partial<OwnItem>) => day(d, (x) => ({ ...x, items: x.items.map((i, q) => (q === k ? { ...i, ...v } : i)) }));
  const empty = o.days.some((d) => !d.items.length);
  // Анкету могли поменять: упражнения, которые теперь нельзя, просим убрать.
  const banned = o.days.flatMap((d) => d.items).filter((i) => !choice.has(i.ex));
  const warn = empty || banned.length ? [] : ownWarnings(o, p);
  const going = s.plan && s.workouts.some((w) => w.runId === s.plan!.runId) && !position(s.plan, s.workouts).finished;
  const editing = ownGoing(s);
  const start = () => {
    if (s.active) { setBad('Сначала закончи начатую тренировку.'); return; }
    const name = o.name.trim() || 'Моя программа';
    try {
      setState(startOwn(getState(), s.brain!, { name, days: o.days.map((d, i) => ({ ...d, name: d.name.trim() || `День ${i + 1}` })) }, s.plan?.time ?? '18:30', Date.now()));
      sessionStorage.removeItem(KEY);
      go('', true);
    } catch (e) { setBad((e as Error).message); }
  };
  const shift = (by: -1 | 1) => {
    const [d, k] = edit!;
    day(d, (x) => { const items = [...x.items]; [items[k], items[k + by]] = [items[k + by], items[k]]; return { ...x, items }; });
    setEdit([d, k + by]);
  };
  const cur = edit && o.days[edit[0]]?.items[edit[1]];
  return (
    <Screen>
      <TopBar onBack={() => back('programs')} />
      <div className="head"><h1>Своя программа</h1><p>Впиши программу, по которой занимаешься. Мы предупредим об опасном, а вес и повторы будем растить по твоим записям.</p></div>
      <label className="field">Название<input value={o.name} maxLength={40} onChange={(e) => save({ ...o, name: e.target.value })} /></label>
      {o.days.map((d, di) => (
        <section className="card col" key={di}>
          <div className="between">
            <input className="day-name" aria-label={`Название дня ${di + 1}`} maxLength={30} value={d.name} onChange={(e) => day(di, (x) => ({ ...x, name: e.target.value }))} />
            {o.days.length > 1 && <button type="button" className="ib flat" aria-label={`Убрать ${d.name}`} onClick={() => save({ ...o, days: o.days.filter((_, i) => i !== di) })}><Icon n="x" s={20} /></button>}
          </div>
          <div className="rows">{d.items.map((x, k) => (
            <button type="button" className="row-link" key={x.ex} onClick={() => setEdit([di, k])}>
              <Thumb id={cardOf(x.ex)} />
              <span>{title(cardOf(x.ex))}<small className="mu">{choice.has(x.ex) ? `${setsText(x.sets, `${x.lo === x.hi ? x.lo : `${x.lo}–${x.hi}`}${EX[x.ex].unit === 'sec' ? ' с' : ''}`)}${x.kg ? `, ${String(x.kg).replace('.', ',')} кг` : ''}` : 'Теперь не подходит по анкете, убери'}</small></span>
              <Icon n="next" s={18} />
            </button>
          ))}</div>
          {d.items.length < MAX_ITEMS && <button type="button" className="btn second" onClick={() => setAdd(di)}><Icon n="plus" s={18} />Добавить упражнение</button>}
        </section>
      ))}
      {o.days.length < MAX_DAYS && <button type="button" className="btn-text" onClick={() => save({ ...o, days: [...o.days, blank(free(o))] })}>Добавить день</button>}
      {warn.length > 0 && <section className="alert"><Icon n="warn" /><div className="col">{warn.map((x) => <p key={x}>{x}</p>)}</div></section>}
      {bad && <p className="note" role="alert">{bad}</p>}
      <p className="note">{o.days.length} {plural(o.days.length, 'тренировка', 'тренировки', 'тренировок')} в неделю. {editing ? 'Штанга, недели и набранные веса продолжатся.' : going ? 'Начнётся новая штанга, прежние записи останутся.' : 'Дни недели возьмём из анкеты.'}</p>
      <div className="bottom"><button type="button" className="btn" disabled={empty || banned.length > 0} onClick={start}>{empty ? 'Добавь упражнения в каждый день' : editing ? 'Сохранить программу' : 'Начать свою программу'}</button></div>
      {add !== null && (
        <Sheet title="Добавить упражнение" onClose={() => setAdd(null)}>
          <h2>{o.days[add].name}: что добавить</h2>
          <ExerciseList ids={[...choice].filter((x) => !o.days[add].items.some((i) => i.ex === x)).map(cardOf).sort((a, b) => title(a).localeCompare(title(b), 'ru'))}
            onPick={(id) => { const at = add; day(at, (x) => ({ ...x, items: [...x.items, newItem(brainOf(id)!.id)] })); setAdd(null); setEdit([at, o.days[at].items.length]); }} />
          <p className="note">Здесь нет упражнений, которые нагружают отмеченные тобой места.</p>
          <button type="button" className="btn-text" onClick={() => setAdd(null)}>Закрыть</button>
        </Sheet>
      )}
      {edit && cur && (
        <Sheet title={title(cardOf(cur.ex))} onClose={() => setEdit(null)}>
          <h2>{title(cardOf(cur.ex))}</h2>
          <div className="steppers">
            <Stepper label="Подходы" value={cur.sets} step={1} min={1} max={10} onChange={(v) => item(...edit, { sets: Math.round(v) })} />
            <Stepper label={EX[cur.ex].unit === 'sec' ? 'Секунды, от' : 'Повторы, от'} value={cur.lo} step={EX[cur.ex].unit === 'sec' ? 5 : 1} min={1} max={300} onChange={(v) => item(...edit, { lo: Math.round(v), hi: Math.max(cur.hi, Math.round(v)) })} />
            <Stepper label="До" value={cur.hi} step={EX[cur.ex].unit === 'sec' ? 5 : 1} min={1} max={300} onChange={(v) => item(...edit, { hi: Math.round(v), lo: Math.min(cur.lo, Math.round(v)) })} />
            <Stepper label="Отдых, секунды" value={cur.rest} step={15} min={15} max={600} onChange={(v) => item(...edit, { rest: Math.round(v) })} />
            {weighted(EX[cur.ex]) && <Stepper label="Вес, кг" value={cur.kg ?? 0} step={2.5} max={500} onChange={(v) => item(...edit, { kg: v || null })} />}
          </div>
          {weighted(EX[cur.ex]) && !cur.kg && <p className="note">Не знаешь вес? Оставь ноль, подберём на первой тренировке.</p>}
          <button type="button" className="btn" onClick={() => setEdit(null)}>Готово</button>
          {o.days[edit[0]].items.length > 1 && <div className="pair">
            <button type="button" className="btn-text" disabled={edit[1] === 0} onClick={() => shift(-1)}>Выше</button>
            <button type="button" className="btn-text" disabled={edit[1] === o.days[edit[0]].items.length - 1} onClick={() => shift(1)}>Ниже</button>
          </div>}
          <button type="button" className="btn-text" onClick={() => { const [d, k] = edit; setEdit(null); day(d, (x) => ({ ...x, items: x.items.filter((_, q) => q !== k) })); }}>Убрать упражнение</button>
        </Sheet>
      )}
    </Screen>
  );
}
