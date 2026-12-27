import { useEffect, useRef, useState } from 'react';
import { exercise } from '../content/kb';
import { hasKg, LOAD_LABEL, META } from '../content/exerciseMeta';
import { RED } from '../content/injury';
import { cancelWorkout, finishWorkout, swapList, swapNow, type Feel } from '../domain/brain';
import { protect } from '../domain/hurts';
import { finishPeak, peakSwap, peakSwaps } from '../domain/peak';
import { num, plural } from '../domain/dates';
import { isMinor } from '../domain/levels';
import { cardOf } from '../content/baza';
import { adjustAfter, endOf, namedWeight, oddSet, position, swapped, title, tooEasy, tooHard, variantChanges } from '../domain/session';
import { getState, setState, useStore } from '../domain/store';
import type { Active, ItemLog, Rx, State, Workout } from '../domain/types';
import { Thumb } from '../ui/BodyMap';
import { PainSheet, type Pain } from '../ui/Pain';
import { Show } from '../ui/Show';
import { Variants } from '../ui/Variants';
import { Icon } from '../ui/icons';
import { PlateLine } from '../ui/PlateLine';
import { Sheet, Stepper, Steps } from '../ui/kit';
import { notifyRest } from '../ui/reminders';
import { go } from '../ui/router';
import { primeSound, signal, useWakeLock } from '../ui/signal';

const left = (i: ItemLog) => !i.skipped && i.sets.some((s) => !s.done);

/** Тренировка по новой базе или подготовка к рекорду: можно рассказать о запасе и боли. */
export const isSmart = (w: Workout) => w.brain !== undefined || w.peak !== undefined;

export function patchActive(f: (a: Active) => Active) {
  setState((s) => ({ active: s.active && f(s.active) }));
}
export const patchItem = (n: number, f: (i: ItemLog) => ItemLog) =>
  patchActive((a) => ({ ...a, workout: { ...a.workout, items: a.workout.items.map((x, k) => (k === n ? f(x) : x)) } }));

export function WorkoutScreen() {
  const s = useStore();
  const [sheet, setSheet] = useState<'swap' | 'pain' | 'exit' | 'tech' | null>(null);
  const [odd, setOdd] = useState('');
  useWakeLock();
  const a = s.active;
  useEffect(() => { if (!a) go('', true); }, [a]);
  if (!a) return null;

  const { items } = a.workout;
  const n = a.index;
  const item = items[n];
  const c = exercise(item.card);
  const m = META[item.card];
  const cur = item.sets.findIndex((x) => !x.done);
  const shown = item.sets[cur < 0 ? item.sets.length - 1 : cur];
  const kg = item.loaded ?? hasKg(m.load);
  const baza = isSmart(a.workout);
  const started = item.sets.some((x) => x.done);
  const step = item.step ?? (isMinor(s.profile!.age) ? 1 : m.step);
  const unit = item.rx.unit === 'sec' ? 'с' : 'раз';
  const nextIdx = items.findIndex((x, k) => k > n && left(x));
  const after = nextIdx >= 0 ? nextIdx : items.findIndex((x, k) => k !== n && left(x));

  const change = (p: Partial<{ kg: number; reps: number }>) =>
    patchItem(n, (i) => ({ ...i, sets: i.sets.map((x, k) => (k >= cur && !x.done ? { ...x, ...p } : x)) }));

  const usual = usualKg(s, item);

  // Вес ещё не известен: без него следующий не посчитать.
  const needKg = !!item.calibrate && kg && cur >= 0 && shown.kg <= 0;
  const end = () => { if (baza && items.some((i) => i.sets.some((x) => x.done))) go('report'); else finish(); };

  const finishSet = (checked = false) => {
    const ask = checked ? '' : oddSet(item, shown, usual);
    if (ask) { setOdd(ask); return; }
    setOdd('');
    primeSound();
    patchItem(n, (i) => ({ ...i, sets: i.sets.map((x, k) => (k === cur ? { ...x, done: true, at: Date.now() } : x)) }));
    patchActive((x) => ({ ...x, rest: { until: Date.now() + item.rx.rest * 1000, total: item.rx.rest, item: n, set: cur } }));
  };
  const show = (index: number) => { patchActive((x) => ({ ...x, index, rest: null })); scrollTo(0, 0); };
  const skip = (pain?: number) => {
    patchItem(n, (i) => ({ ...i, skipped: true, ...(pain !== undefined && { pain }) }));
    setSheet(null);
    if (after >= 0) show(after);
  };

  const last = [...s.workouts].reverse().flatMap((w) => w.items).find((i) => i.card === item.card && i.sets.some((x) => x.done));
  const prev = last && last.sets.filter((x) => x.done).map((x) => (kg && x.kg ? `${num(x.kg)}\u00a0×\u00a0${x.reps}` : x.reps)).join(', ');
  const named = !baza && !prev && !!s.profile!.strength && namedWeight(item.card, s.profile!);
  const heavy = !baza && m.load === 'bar' && !started && n < 2 && item.sets[0].kg >= 40;

  return (
    <main className="screen workout">
      <div className="topbar">
        <button type="button" className="ib" aria-label="Закрыть тренировку" onClick={() => setSheet('exit')}><Icon n="x" /></button>
        <div className="topbar-mid"><Steps n={n + 1} of={items.length} /></div>
        <small className="mu">{n + 1} из {items.length}</small>
      </div>
      <div><h1>{c.title}</h1><p className="mu">{c.muscles}</p></div>
      <button type="button" className="card tech" onClick={() => setSheet('tech')} aria-label={`Техника: ${c.title}`}>
        <Show key={item.card} id={item.card} mini />
        <span className="tech-tx"><b>{c.cue}</b><small>{c.setup}</small><em>Вся техника</em></span>
      </button>

      {!started && item.warm?.length ? <Ramp list={item.warm} /> : null}
      {n === 0 && !started && !heavy && !item.warm?.length && <p className="note">Сначала разминка: 4 минуты быстрой ходьбы или велосипеда, потом один лёгкий подход этого упражнения.</p>}
      {heavy && <WarmUp kg={item.sets[0].kg} />}

      <section className="card col">
        <p className="goal">{goal(item.rx)}</p>
        {item.why && item.why.length > 0 && <small className="mark">{item.why.join(', ')}</small>}
        <div className="steppers">
          {kg && <Stepper label={LOAD_LABEL[m.load]} value={shown.kg} step={step} onChange={(v) => change({ kg: v })} />}
          <Stepper label={`${item.rx.unit === 'sec' ? 'Секунды' : 'Повторы'}${item.rx.per ? ` ${item.rx.per}` : ''}`} value={shown.reps} min={1}
            step={item.rx.unit === 'sec' ? 5 : 1} onChange={(v) => change({ reps: Math.round(v) })} />
        </div>
        {m.load === 'bar' && cur >= 0 && <PlateLine kg={shown.kg} />}
        {item.rx.unit === 'sec' && cur >= 0 && <Stopwatch key={`${n}-${cur}`} onStop={(sec) => change({ reps: Math.max(1, sec) })} />}
        <div className="sets">
          {item.sets.map((x, k) => (
            <button type="button" key={k} disabled={!x.done} className={k === cur ? 'cur' : ''}
              aria-label={x.done ? `Подход ${k + 1} сделан. Исправить` : `Подход ${k + 1}`}
              onClick={() => patchItem(n, (i) => ({ ...i, sets: i.sets.map((y, q) => (q === k ? { ...y, done: false, rir: null } : y)) }))}>
              <small>Подход {k + 1}</small>
              <b>{kg && x.kg ? `${num(x.kg)} кг × ${x.reps}` : `${x.reps} ${unit}`}</b>
              {x.done ? <i><Icon n="check" s={17} w={2.6} /></i> : k === cur ? <em>сейчас</em> : null}
            </button>
          ))}
        </div>
        <small className="mu">{item.calibrate && kg ? `Рабочий вес пока не знаем. Возьми такой, с которым выйдет ${item.rx.lo}–${item.rx.hi} раз с запасом, дальше посчитаем сами.` : prev ? `В прошлый раз: ${prev}` : kg ? named || (baza && shown.kg > 0) ? 'Вес посчитан по твоим данным. Если тяжело, убавь и держи запас.' : 'Первый раз. Возьми лёгкий вес и подбери рабочий по запасу.' : 'Первый раз. Запомним результат.'}</small>
      </section>

      <Note key={item.card} id={item.card} />
      <div className="pair">
        <button type="button" className="btn-s" onClick={() => setSheet('swap')}><Icon n="swap" s={18} />{c.place === 'дом' || (baza && s.profile!.place === 'дом') ? 'Не подходит' : 'Занято'}</button>
        <button type="button" className="btn-s" onClick={() => setSheet('pain')}><Icon n="warn" s={18} />Больно</button>
      </div>
      <div className="bottom">
        {item.skipped && <button type="button" className="btn-text" onClick={() => patchItem(n, (i) => ({ ...i, skipped: false }))}>Вернуть пропущенное упражнение</button>}
        {cur >= 0 && !item.skipped
          ? <button type="button" className="btn" disabled={needKg} onClick={() => finishSet()}>{needKg ? 'Впиши вес' : `Подход ${cur + 1} готов`}</button>
          : after >= 0
            ? <button type="button" className="btn" onClick={() => show(after)}>Дальше: {title(items[after].card)}</button>
            : <button type="button" className="btn" onClick={end}>Закончить тренировку</button>}
        <div className="pair">
          {n > 0 && <button type="button" className="btn-text" onClick={() => show(n - 1)}>Предыдущее</button>}
          {n < items.length - 1 && <button type="button" className="btn-text" onClick={() => show(n + 1)}>Следующее</button>}
        </div>
        <button type="button" className="btn-text" onClick={() => go('report')}>Записать всё разом</button>
      </div>

      {a.rest && <Rest key={`${a.rest.item}-${a.rest.set}`} a={a} onNext={(rir, sloppy) => {
        const r = a.rest!;
        patchItem(r.item, (i) => {
          const saved = { ...i, ...(sloppy !== undefined && { sloppy }), sets: i.sets.map((x, k) => (k === r.set ? { ...x, rir } : x)) };
          return rir === null ? saved : adjustAfter(saved, rir);
        });
        const moreHere = item.sets.some((x) => !x.done);
        if (moreHere) patchActive((x) => ({ ...x, rest: null }));
        else if (after >= 0) show(after);
        else end();
      }} form={baza && !item.sets.some((x) => !x.done)} nextLabel={item.sets.some((x) => !x.done) ? 'К следующему подходу' : after >= 0 ? `Дальше: ${title(items[after].card)}` : 'Закончить тренировку'} />}

      {odd && (
        <Sheet title="Проверь число" onClose={() => setOdd('')}>
          <h2>{odd}</h2>
          <p className="mu">Следующий вес считаем по этой записи, поэтому опечатка собьёт план.</p>
          <button type="button" className="btn" onClick={() => setOdd('')}>Исправить</button>
          <button type="button" className="btn second" onClick={() => finishSet(true)}>Всё верно</button>
        </Sheet>
      )}
      {sheet === 'swap' && <Swap n={n} onClose={() => setSheet(null)} onSkip={() => skip()} />}
      {sheet === 'pain' && (baza ? (
        <PainSheet next=": дальше" onClose={() => setSheet(null)} onEnd={() => { setSheet(null); end(); }} onSave={(p) => {
          savePain(n, p);
          if (p.kind === 'stop') { finish(); return; }
          if (p.pain > 2) skip(p.pain); else setSheet(null);
        }} />
      ) : (
        <Sheet title="Больно" onClose={() => setSheet(null)}>
          <h2>Положи вес и сядь</h2>
          <p>Острая боль в суставе или мышце: сегодня это упражнение больше не делай и не проверяй боль ещё одним подходом.</p>
          <p className="alert"><Icon n="warn" />Боль в груди, обморок, сильная одышка в покое: вызывай скорую, 103 или 112.</p>
          <p className="note">{RED}: тоже сразу в скорую или травмпункт.</p>
          <button type="button" className="btn" onClick={() => skip()}>Пропустить упражнение</button>
          <button type="button" className="btn second" onClick={() => { setSheet(null); end(); }}>Закончить тренировку</button>
          <button type="button" className="btn-text" onClick={() => setSheet(null)}>Вернуться</button>
        </Sheet>
      ))}
      {sheet === 'exit' && (
        <Sheet title="Выйти из тренировки" onClose={() => setSheet(null)}>
          <h2>Уже уходишь?</h2>
          <p className="mu">Подходы сохранены. Можно вернуться позже или закончить сейчас.</p>
          <button type="button" className="btn" onClick={() => setSheet(null)}>Продолжить</button>
          <button type="button" className="btn second" onClick={() => go('')}>Сделать паузу</button>
          {items.some((i) => i.sets.some((x) => x.done))
            ? <button type="button" className="btn second" onClick={() => (baza ? go('report') : finish())}>Закончить и засчитать</button>
            : <button type="button" className="btn second" onClick={() => { drop(); go('', true); }}>Отменить тренировку</button>}
          {baza && items.some((i) => i.sets.some((x) => x.done)) && <button type="button" className="btn-text" onClick={() => { drop(); go('', true); }}>Удалить без записи</button>}
        </Sheet>
      )}
      {sheet === 'tech' && (
        <Sheet title="Техника" onClose={() => setSheet(null)}>
          <h2>{c.title}</h2>
          <Show id={item.card} />
          <dl className="tech-list">
            <dt>Встань</dt><dd>{c.setup}</dd>
            <dt>Двигайся</dt><dd>{c.movement}</dd>
            <dt>Дыши</dt><dd>{c.breathing}</dd>
            <dt>Ошибки</dt><dd>{c.mistakes}</dd>
            <Variants c={c} />
          </dl>
          <button type="button" className="btn second" onClick={() => setSheet(null)}>Понятно</button>
        </Sheet>
      )}
    </main>
  );
}

export function goal(rx: Rx): string {
  const r = rx.lo === rx.hi ? `${rx.lo}` : `${rx.lo}–${rx.hi}`;
  if (rx.unit === 'sec') return `Цель: ${r} секунд`;
  const [a, b] = rx.reserve;
  const reserve = b === 0 ? 'до отказа с чистой техникой' : `запас ${a === b ? a : `${a}–${b}`} ${plural(b, 'повтор', 'повтора', 'повторов')}`;
  return `Цель: ${r} ${rx.lo === rx.hi ? plural(rx.hi, 'раз', 'раза', 'раз') : 'раз'}${rx.per ? ` ${rx.per}` : ''}, ${reserve}`;
}

/** Пометка к упражнению: остаётся до следующего раза. */
function Note({ id }: { id: string }) {
  const { notes } = useStore();
  const [open, setOpen] = useState(false);
  const text = notes[id] ?? '';
  const save = (v: string) => {
    const { [id]: _old, ...rest } = notes;
    setState({ notes: v.trim() ? { ...rest, [id]: v.trim() } : rest });
    setOpen(false);
  };
  if (!open) return <button type="button" className={text ? 'memo' : 'btn-text'} onClick={() => setOpen(true)}>{text ? <><small className="mu">Твоя пометка</small>{text}</> : 'Добавить пометку'}</button>;
  return (
    <label className="memo">Твоя пометка
      <textarea autoFocus rows={2} maxLength={200} defaultValue={text}
        placeholder="Например: сиденье на 4, узкий хват" 
        onChange={(e) => { const v = e.target.value; setState((s) => ({ notes: { ...s.notes, [id]: v } })); }} onBlur={(e) => save(e.target.value)} />
    </label>
  );
}

function WarmUp({ kg }: { kg: number }) {
  const w = (share: number) => num(Math.max(20, Math.round((kg * share) / 2.5) * 2.5));
  return (
    <section className="ramp" aria-label="Разминочные подходы">
      <b>Разминка перед рабочим весом</b>
      <div><span>{w(0.5)} кг × 8</span><span>{w(0.7)} кг × 4</span><span>{w(0.85)} кг × 2</span></div>
    </section>
  );
}

/** Разминка из программы: сколько и с каким весом. */
const Ramp = ({ list }: { list: { kg: number; reps: number }[] }) => (
  <section className="ramp" aria-label="Разминочные подходы">
    <b>Разминка перед рабочим весом</b>
    <div>{list.map((x, i) => <span key={i}>{x.kg ? `${num(x.kg)} кг × ${x.reps}` : `${x.reps} раз`}</span>)}</div>
  </section>
);

function Stopwatch({ onStop }: { onStop: (sec: number) => void }) {
  const [from, setFrom] = useState<number | null>(null);
  const now = useNow(from !== null);
  const sec = from ? Math.max(0, Math.floor((now - from) / 1000)) : 0;
  return (
    <button type="button" className="btn second" onClick={() => { if (from) { onStop(Math.floor((Date.now() - from) / 1000)); setFrom(null); } else setFrom(Date.now()); }}>
      <Icon n="clock" s={20} />{from ? `Стоп: ${sec} с` : 'Засечь время'}
    </button>
  );
}

function useNow(on: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [on]);
  return now;
}

const RING = 377;

function Rest({ a, onNext, nextLabel, form }: { a: Active; onNext: (rir: number | null, sloppy?: boolean) => void; nextLabel: string; form: boolean }) {
  const [sloppy, setSloppy] = useState(false);
  const r = a.rest!;
  const item = a.workout.items[r.item];
  const [rir, setRir] = useState<number | null>(r.rir ?? null);
  const pick = (v: number) => { setRir(v); patchActive((x) => ({ ...x, rest: x.rest && { ...x.rest, rir: v } })); };
  const now = useNow(true);
  const ms = Math.max(0, r.until - now);
  const sec = Math.ceil(ms / 1000);
  const over = sec === 0;
  const rang = useRef(over);
  useEffect(() => { if (over && !rang.current) { rang.current = true; signal(); } }, [over]);
  const last = nextLabel === 'Закончить тренировку';
  useEffect(() => {
    // На открытом экране сигналит сам таймер, уведомление нужно только в фоне.
    const sync = () => void notifyRest(document.hidden && !last ? r.until : null);
    document.addEventListener('visibilitychange', sync);
    return () => { document.removeEventListener('visibilitychange', sync); void notifyRest(null); };
  }, [r.until, last]);
  return (
    <Sheet title="Отдых" onClose={() => undefined} dismissible={false}>
      {!last && (
        <div className="rest">
          <div className="ring">
            <svg aria-hidden="true" viewBox="0 0 132 132"><circle cx="66" cy="66" r="60" /><circle cx="66" cy="66" r="60" className="run" strokeDasharray={RING} strokeDashoffset={RING * (1 - Math.min(1, ms / 1000 / r.total))} /></svg>
            <b role="timer">{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</b>
          </div>
          <div className="col">
            <div><h2>{over ? 'Пора' : 'Отдыхай'}</h2><p className="mu">{over ? 'Начинай, когда отдышишься.' : 'Подыши спокойно, попей воды.'}</p></div>
            <button type="button" className="btn-s up" onClick={() => {
              rang.current = false;
              patchActive((x) => ({ ...x, rest: x.rest && { ...x.rest, until: Math.max(Date.now(), x.rest.until) + 30_000, total: x.rest.total + 30 } }));
            }}>Ещё 30 секунд</button>
          </div>
        </div>
      )}
      {item.rx.unit === 'reps' && (
        <fieldset className="rir">
          <legend>Сколько повторов в запасе?</legend>
          <div>{[0, 1, 2, 3, 4, 5].map((v) => <button type="button" key={v} aria-pressed={rir === v} onClick={() => pick(v)}>{v === 5 ? '5+' : v}</button>)}</div>
          <p className="mu" role="status">{rir === null ? 'Честный ответ поможет подобрать вес.' : hint(item, rir)}</p>
        </fieldset>
      )}
      {form && <label className="check"><input type="checkbox" checked={sloppy} onChange={(e) => setSloppy(e.target.checked)} /><span>Техника ломалась<small className="mu">Тогда вес не прибавим</small></span></label>}
      <button type="button" className="btn" onClick={() => (form ? onNext(rir, sloppy) : onNext(rir))}>{nextLabel}</button>
    </Sheet>
  );
}

function hint(i: ItemLog, rir: number): string {
  const more = i.sets.some((s) => !s.done);
  const kg = i.loaded ?? hasKg(META[i.card].load);
  if (tooHard(i.rx, rir)) return more ? (kg ? 'Это предел. В следующем подходе возьмём легче.' : 'Это предел. В следующем подходе сделай меньше повторов.') : 'Это предел. Вес пока не прибавляем.';
  if (tooEasy(i.rx, rir)) return more && kg ? 'Слишком легко. В следующем подходе прибавим.' : 'Слишком легко. В следующий раз сделай больше.';
  if (rir > i.rx.reserve[1]) return 'Легко. Можно сделать больше повторов.';
  if (rir < i.rx.reserve[0]) return 'Тяжеловато. Оставь чуть больше запаса.';
  return 'В самый раз.';
}

export function Swap({ n, onClose, onSkip }: { n: number; onClose: () => void; onSkip: () => void }) {
  const s = useStore();
  const a = s.active!;
  const item = a.workout.items[n];
  const minor = isMinor(s.profile!.age);
  const used = new Set(a.workout.items.map((i) => i.card));
  const started = item.sets.some((x) => x.done);
  const [keep, setKeep] = useState(false);
  const baza = a.workout.brain !== undefined;
  const list = a.workout.peak ? peakSwaps(s, item) : baza ? swapList(s, item) : [...new Set([item.slot, ...exercise(item.card).swaps, ...exercise(item.slot).swaps])]
    .filter((id) => id !== item.card && !used.has(id) && !(minor && exercise(id).level_from !== 'новичок'));
  const pick = (id: string) => {
    if (a.workout.peak) { patchItem(n, (i) => peakSwap(s, i, id)); onClose(); return; }
    if (baza) { setState(swapNow(s, n, id, keep, Date.now())); onClose(); return; }
    patchItem(n, (i) => swapped(s.profile!, s.plan!, s.workouts, a.workout.kind, i, id));
    if (keep) {
      const { [item.slot]: _old, ...rest } = s.plan!.variants;
      setState({ plan: { ...s.plan!, variants: id === item.slot ? rest : { ...rest, [item.slot]: id } } });
    }
    onClose();
  };
  return (
    <Sheet title="Замена" onClose={onClose}>
      <h2>Чем заменить</h2>
      {started && <p className="mu">Сделанные подходы этого упражнения не сохранятся.</p>}
      {list.length > 0 && !a.workout.peak && <label className="check"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /><span>Оставить замену до конца программы</span></label>}
      <div className="rows">
        {list.map((id) => (
          <button type="button" className="row-link" key={id} onClick={() => pick(id)}><Thumb id={id} /><span>{title(id)}</span><Icon n="next" s={18} /></button>
        ))}
      </div>
      {!list.length && <p className="mu">Все замены уже есть в этой тренировке.</p>}
      <button type="button" className="btn second" onClick={onSkip}>Пропустить упражнение</button>
      <button type="button" className="btn-text" onClick={onClose}>Оставить как есть</button>
    </Sheet>
  );
}

/** Прошлый раз, а если его не было, вес из программы. */
export function usualKg(s: State, item: ItemLog): number | null {
  return [...s.workouts].reverse().flatMap((w) => w.items).find((i) => i.card === item.card && i.sets.some((x) => x.done && x.kg > 0))?.sets.filter((x) => x.done).at(-1)?.kg
    ?? item.sets.find((x) => x.done)?.kg ?? s.brain?.client.state?.sessions.flatMap((q) => q.items).find((i) => i.key === item.key && cardOf(i.ex) === item.card)?.w ?? null;
}

/** Боль записываем у упражнения, а место начнём беречь после тренировки. */
export function savePain(n: number | null, p: Pain) {
  if (n !== null) patchItem(n, (i) => ({ ...i, pain: p.pain }));
  const { place } = p;
  if (place && p.pain > 2) patchActive((a) => ({ ...a, hurts: [...(a.hurts ?? []).filter((h) => h.place !== place), { place, kind: p.kind }] }));
}
/** Места из тренировки: начинаем беречь, даже если саму запись удалили. */
function keepSafe(list: Active['hurts'], id?: string) {
  for (const h of list ?? []) setState((s) => protect(s, h.place, h.kind, Date.now(), id));
}

/** Убрать начатую тренировку, будто её не было. */
function drop() {
  const { active } = getState();
  setState((s) => (s.active?.workout.brain === undefined ? { active: null } : cancelWorkout(s)));
  keepSafe(active?.hurts);
}

/** Засчитать тренировку. Если её забыли закрыть, временем конца станет последний подход. */
export function finish(comment = '', feel?: Feel) {
  const s = getState();
  const a = s.active;
  if (!a || !s.plan) return;
  if (!a.workout.items.some((i) => i.sets.some((x) => x.done))) {
    drop();
    go('', true);
    return;
  }
  const w = { ...a.workout, endedAt: endOf(a.workout, Date.now()) };
  if (w.peak !== undefined) {
    setState(finishPeak(s, w, feel));
    keepSafe(a.hurts, w.id);
    go(`done/${w.id}`, true);
    return;
  }
  if (w.brain !== undefined) {
    setState(finishWorkout(s, w, comment, feel));
    keepSafe(a.hurts, w.id);
    go(`done/${w.id}`, true);
    return;
  }
  const pos = position(s.plan, s.workouts);
  const variants = { ...s.plan.variants };
  for (const v of variantChanges(w)) variants[v.slot] = v.to;
  setState({
    workouts: [...s.workouts, w],
    active: null,
    plan: { ...s.plan, variants, lagging: pos.week > 7 ? null : s.plan.lagging },
  });
  go(`done/${w.id}`, true);
}
