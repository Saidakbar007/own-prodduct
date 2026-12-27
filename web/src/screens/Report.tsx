import { useEffect, useState } from 'react';
import { PLACE } from '../content/injury';
import { easyRir, type Feel } from '../domain/brain';
import { num, plural } from '../domain/dates';
import { oddSet, title } from '../domain/session';
import { useStore } from '../domain/store';
import { asPlanned, needsKg, noAnswer, writeSets } from '../domain/written';
import type { HurtPlace, ItemLog, State } from '../domain/types';
import { Icon } from '../ui/icons';
import { NumberField, Screen, Sheet, TopBar } from '../ui/kit';
import { PainSheet } from '../ui/Pain';
import { back, go } from '../ui/router';
import { finish, isSmart, patchActive, patchItem, savePain, Swap, usualKg } from './Workout';

const list = (i: ItemLog) => i.sets.filter((x) => x.done);
const text = (i: ItemLog, sets: { kg: number; reps: number }[]) => sets.map((x) => (i.loaded && x.kg ? `${num(x.kg)}\u00a0×\u00a0${x.reps}` : `${x.reps}`)).join(', ');
const feelOf = (i: ItemLog, rir: number | null | undefined): Feel | null => (rir === null || rir === undefined ? null : rir === 0 ? 'hard' : rir >= easyRir(i.rx) ? 'easy' : 'ok');

/** Что сделано на самом деле: таблица по упражнениям. По ней считаем следующие веса. Прочерк значит «не делал». */
export function Report() {
  const s = useStore();
  const a = s.active;
  const [feel, setFeel] = useState<Feel | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [swap, setSwap] = useState<number | null>(null);
  const [pain, setPain] = useState<{ n: number | null; place: HurtPlace | null } | null>(null);
  const [odd, setOdd] = useState<string[]>([]);
  const [bad, setBad] = useState('');
  useEffect(() => { if (!a) go('', true); }, [a]);
  if (!a) return null;
  const { items } = a.workout;
  const baza = isSmart(a.workout);
  const empty = items.filter((i) => !list(i).length).length;
  const any = empty < items.length;
  const hurts = a.hurts ?? [];
  const done = (checked = false) => {
    const ask = checked ? [] : odds(s, items);
    if (ask.length) { setOdd(ask); return; }
    setOdd([]);
    try { finish('', feel ?? undefined); } catch (e) { setBad((e as Error).message); }
  };
  const fillAll = () => patchActive((q) => ({ ...q, rest: null, workout: { ...q.workout, items: q.workout.items.map((i) => (noAnswer(i) ? asPlanned(i, Date.now()) : i)) } }));
  return (
    <Screen className="report">
      <TopBar onBack={() => back('workout')}><small className="mu">{a.workout.name}</small></TopBar>
      <div className="head"><h1>Как прошло?</h1><p>Впиши, что сделал. Не делал упражнение: оставь прочерк. По этой таблице посчитаем следующую тренировку.</p></div>
      {items.some(noAnswer) && <button type="button" className="btn second" onClick={fillAll}>{any || items.some((i) => i.skipped) ? 'Остальное сделал по плану' : 'Сделал всё по плану'}</button>}
      <section className="card log" aria-label="Что сделал">
        <div className="log-row log-head" aria-hidden="true"><span>Упражнение</span><span>Вес, кг</span><span>Повторы</span><span>Подходы</span></div>
        {items.map((i, n) => (
          <Row key={`${n}-${i.card}`} i={i} n={n} open={open === n} setOpen={(x) => setOpen(x ? n : null)} baza={baza} onSwap={() => setSwap(n)} onPain={() => setPain({ n, place: null })} />
        ))}
      </section>
      <p className="note">Подходы были разные, было больно или делал другое упражнение: нажми «Уточнить».</p>

      {baza && (
        <fieldset className="chips three">
          <legend>Как нагрузка в целом?</legend>
          <div>{([['easy', 'Легко'], ['ok', 'В самый раз'], ['hard', 'Слишком тяжело']] as const).map(([v, t]) => <button type="button" key={v} aria-pressed={feel === v} onClick={() => setFeel(feel === v ? null : v)}>{t}</button>)}</div>
          <p className="mu" role="status">{feel === 'easy' ? 'Где вышли все повторы, прибавим смелее.' : feel === 'hard' ? 'Прибавлять не будем. Второй раз подряд сделает неделю лёгкой.' : feel === 'ok' ? 'Прибавим там, где вышли все повторы.' : ''}</p>
        </fieldset>
      )}
      {baza && (
        <section className="card col">
          <h2>Что-то болело?</h2>
          {hurts.map((h) => (
            <div className="between" key={h.place}><span>{h.place === 'other' ? 'Запомним и спросим в следующий раз' : `Будем беречь ${PLACE[h.place].low}`}</span>
              <button type="button" className="link" onClick={() => patchActive((q) => ({ ...q, hurts: q.hurts?.filter((x) => x.place !== h.place) }))}>Убрать</button></div>
          ))}
          <button type="button" className="btn-s up" onClick={() => setPain({ n: null, place: null })}><Icon n="warn" s={18} />{hurts.length ? 'Ещё одно место' : 'Отметить боль'}</button>
        </section>
      )}
      {bad && <p className="note" role="alert">{bad}</p>}
      {any && empty > 0 && <p className="note" role="status">Прочерк у {empty} {plural(empty, 'упражнения', 'упражнений', 'упражнений')}: посчитаем, что {empty === 1 ? 'его' : 'их'} не было.</p>}
      <div className="bottom">
        <button type="button" className="btn" disabled={!any} onClick={() => done()}>{any ? 'Закончить и посчитать' : 'Впиши хотя бы одно упражнение'}</button>
      </div>

      {swap !== null && <Swap n={swap} onClose={() => setSwap(null)} onSkip={() => { patchItem(swap, (i) => ({ ...i, skipped: true })); setSwap(null); }} />}
      {pain && <PainSheet place={pain.place} needPlace={pain.n === null} onClose={() => setPain(null)} onSave={(p) => { savePain(pain.n, p); setPain(null); if (p.kind === 'stop') done(true); }} />}
      {odd.length > 0 && (
        <Sheet title="Проверь число" onClose={() => setOdd([])}>
          <h2>Проверь числа</h2>
          {odd.map((x) => <p key={x}>{x}</p>)}
          <p className="mu">Следующий вес считаем по этой записи, поэтому опечатка собьёт план.</p>
          <button type="button" className="btn" onClick={() => setOdd([])}>Исправить</button>
          <button type="button" className="btn second" onClick={() => done(true)}>Всё верно</button>
        </Sheet>
      )}
    </Screen>
  );
}

function odds(s: State, items: ItemLog[]): string[] {
  return items.flatMap((i) => {
    if (i.loaded && list(i).length && !list(i).some((x) => x.kg)) return [`${title(i.card)}. Вес не вписан.`];
    // Обычный вес берём без сегодняшних подходов, иначе опечатка сравнится сама с собой.
    const usual = usualKg(s, { ...i, sets: [] });
    const q = list(i).map((x) => oddSet(i, x, usual)).find(Boolean);
    return q ? [`${title(i.card)}. ${q}`] : [];
  });
}
/** Одинаковые подходы видны в трёх клетках. Разные показываем строкой: правят их по одному в «Уточнить». */
function Row({ i, n, open, setOpen, baza, onSwap, onPain }: { i: ItemLog; n: number; open: boolean; setOpen: (x: boolean) => void; baza: boolean; onSwap: () => void; onPain: () => void }) {
  const sets = list(i);
  const plan = i.sets.map(({ kg, reps }) => ({ kg, reps }));
  const name = title(i.card);
  const lost = needsKg(i);
  const sec = i.rx.unit === 'sec';
  const kg = plan[0]?.kg;
  const planText = `${i.rx.sets} ${plural(i.rx.sets, 'подход', 'подхода', 'подходов')} по ${i.rx.lo === i.rx.hi ? i.rx.lo : `${i.rx.lo}\u2060–\u2060${i.rx.hi}`}${sec ? ' с' : ''}${i.rx.per ? ` ${i.rx.per}` : ''}${i.loaded && !!kg && !lost && !sets.length ? `, ${num(kg)}\u00a0кг` : ''}`;
  const write = (x: { kg: number; reps: number }[], rir?: number | null) => patchItem(n, (q) => (x.length ? writeSets(q, x, Date.now(), rir) : { ...q, skipped: true, sets: q.sets.map((y) => ({ ...y, done: false, rir: null })) }));
  /** Вписали одну клетку: остальное берём из плана. */
  const base = sets.length ? sets : plan;
  const same = sets.every((x) => x.kg === sets[0].kg && x.reps === sets[0].reps);
  const count = (v: number) => write(Array.from({ length: Math.round(v) }, (_, k) => base[k] ?? base.at(-1)!));
  const now = feelOf(i, sets.at(-1)?.rir);
  const rate = (v: Feel) => write(sets, now === v ? null : v === 'easy' ? easyRir(i.rx) : v === 'ok' ? i.rx.reserve[1] : 0);
  const on = sets.length > 0;
  return (
    <div className="log-item" role="group" aria-label={name}>
      <div className="log-row">
        <b className="log-name">{name}</b>
        {on && !same
          ? <button type="button" className="log-mix" aria-label={`${name}, подходы разные: ${text(i, sets)}. Изменить`} onClick={() => setOpen(true)}>{text(i, sets)}</button>
          : (
            <>
              {i.loaded ? <NumberField label={`${name}: вес, кг`} value={on ? sets[0].kg || null : null} placeholder={on ? 'кг?' : '—'} max={999} onChange={(v) => write(base.map((x) => ({ ...x, kg: v })))} /> : <small className="mu">без веса</small>}
              <NumberField label={`${name}: ${sec ? 'секунды' : 'повторы'}`} value={on ? sets[0].reps : null} placeholder="—" min={1} max={999} onChange={(v) => write(base.map((x) => ({ ...x, reps: Math.round(v) })))} />
              <NumberField label={`${name}: подходы`} value={on ? sets.length : null} placeholder="—" max={12} onChange={count} onClear={() => count(0)} />
            </>
          )}
      </div>
      <div className="log-foot">
        <small className="mu">{sec ? 'Секунды. ' : ''}План: {planText}</small>
        {on
          ? <button type="button" className="link" aria-label={`Прочерк: не делал ${name}`} onClick={() => { write([]); setOpen(false); }}>Не делал</button>
          : <button type="button" className="link" aria-label={`По плану: ${name}`} onClick={() => write(plan)}>По плану</button>}
        <button type="button" className="link" aria-expanded={open} aria-label={`Уточнить: ${name}`} onClick={() => setOpen(!open)}>{open ? 'Свернуть' : i.pain ? 'Боль' : 'Уточнить'}</button>
      </div>
      {on && i.loaded && !sets.some((x) => x.kg) && <p className="note" role="status">Впиши вес, иначе не посчитаем следующий.</p>}
      {open && (
        <div className="rep-sets">
          {sets.map((x, k) => (
            <div key={k}>
              <small className="mu">{k + 1}</small>
              {i.loaded && <><NumberField label={`${name}, подход ${k + 1}: вес, кг`} value={x.kg || null} placeholder="кг" max={999} onChange={(v) => write(sets.map((y, q) => (q === k || (q > k && y.kg === x.kg) ? { ...y, kg: v } : y)))} /><small className="mu">кг ×</small></>}
              <NumberField label={`${name}, подход ${k + 1}: ${sec ? 'секунды' : 'повторы'}`} value={x.reps} min={1} max={999} onChange={(v) => write(sets.map((y, q) => (q === k ? { ...y, reps: Math.round(v) } : y)))} />
              <small className="mu">{sec ? 'с' : 'раз'}</small>
              <button type="button" className="ib" aria-label={`Убрать подход ${k + 1}`} onClick={() => write(sets.filter((_, q) => q !== k))}><Icon n="x" s={18} /></button>
            </div>
          ))}
          {on && <button type="button" className="btn-s up" onClick={() => write([...sets, { kg: sets.at(-1)!.kg, reps: sets.at(-1)!.reps }])}>Ещё подход</button>}
          {on && !sec && (
            <div className="feel" role="group" aria-label={`${name}: как далось`}>
              {([['easy', 'Легко'], ['ok', 'Нормально'], ['hard', 'На пределе']] as const).map(([v, t]) => <button type="button" key={v} aria-pressed={now === v} onClick={() => rate(v)}>{t}</button>)}
            </div>
          )}
          {baza && !on && <button type="button" className="btn-s up" onClick={onSwap}>Делал другое упражнение</button>}
          {baza && <button type="button" className={i.pain ? 'btn-text hurt' : 'btn-text'} onClick={onPain}>{i.pain ? 'Боль отмечена. Изменить' : 'Было больно'}</button>}
        </div>
      )}
    </div>
  );
}
