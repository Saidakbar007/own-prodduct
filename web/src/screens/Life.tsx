import { useState, useRef } from 'react';
import { READY } from '../content/spheres';

import { dayKey } from '../domain/practices';
import { ASK, BUSY, clash, daysLeft, deepAsks, HOME, MONEY, OLD, PEAK, QUITS, type Ask, type Opt } from '../domain/spheres/ask';
import { helpOf } from '../domain/spheres/engine';
import { EMPTY_LIFE, openSpheres, sphereName } from '../domain/spheres/person';
import type { Block, Busy, Deep, Life as LifeData, Ride, SphereId } from '../domain/spheres/types';
import { isMinor } from '../domain/levels';
import { clock, minutesOf } from '../domain/spheres/week';
import { getState, setState, useStore } from '../domain/store';
import { Icon } from '../ui/icons';
import { Option, Screen, Steps, TopBar } from '../ui/kit';
import { back, go } from '../ui/router';
import { sphereIcon } from '../ui/sphereIcon';
import { DayPicker } from './Onboarding';

const KEY = 'newlife-life';
/** Одинаковые часы в разные дни: одна строка на экране. */
interface Row { kind: Block['kind']; days: number[]; from: number; to: number }
interface Draft { life: LifeData; deep: Deep; rows: Row[]; /** Смены плавают: расписания нет. */ loose: boolean }

const rowsOf = (blocks: Block[]) => blocks.reduce<Row[]>((out, b) => {
  const same = out.find((r) => r.kind === b.kind && r.from === b.from && r.to === b.to);
  if (same) same.days.push(b.day); else out.push({ kind: b.kind, days: [b.day], from: b.from, to: b.to });
  return out;
}, []);
const blocksOf = (rows: Row[]) => rows.flatMap((r) => r.days.map((day) => ({ day, from: r.from, to: r.to, kind: r.kind })));
const USUAL: Partial<Record<Busy, Row>> = {
  school: { kind: 'study', days: [0, 1, 2, 3, 4, 5], from: 480, to: 780 }, uni: { kind: 'study', days: [0, 1, 2, 3, 4], from: 540, to: 900 },
  work: { kind: 'work', days: [0, 1, 2, 3, 4], from: 540, to: 1080 }, own: { kind: 'work', days: [0, 1, 2, 3, 4, 5], from: 600, to: 1140 }, shifts: { kind: 'work', days: [0, 2, 4], from: 480, to: 1200 },
};
/** Учёба вместе с работой: смена начинается после занятий. */
const guess = (busy: Busy[]): Row[] => busy.flatMap((b) => (USUAL[b] ? [structuredClone(USUAL[b])] : [])).map((r, _, all) => (r.kind === 'work' && all.some((x) => x.kind === 'study') && r.from < 900 ? { ...r, from: 960, to: 1260 } : r));

const same = (a: Row[], b: Row[]) => JSON.stringify(a) === JSON.stringify(b);
/** Занятость поменяли: свои часы остаются, новое дело добавляем рядом и просим проверить. */
function rowsFor(was: Busy[], busy: Busy[], rows: Row[]): Row[] {
  if (!rows.length || same(rows, guess(was))) return guess(busy);
  const need = new Set(guess(busy).map((r) => r.kind)), keep = rows.filter((r) => need.has(r.kind));
  return [...keep, ...guess(busy).filter((r) => !keep.some((x) => x.kind === r.kind)).map((r) => {
    const end = Math.max(0, ...keep.filter((x) => x.from < r.to && x.to > r.from).map((x) => x.to));
    return end ? { ...r, from: Math.min(end + 60, 1140), to: Math.min(end + 60, 1140) + 240 } : r;
  })];
}

function first(): Draft {
  const s = getState();
  if (s.spheres) return { life: s.spheres.life, deep: s.spheres.deep, rows: rowsOf(s.spheres.life.blocks), loose: s.spheres.life.busy.includes('shifts') && !s.spheres.life.blocks.length };
  try { const saved = localStorage.getItem(KEY); if (saved) return { ...JSON.parse(saved) }; } catch { /* начнём заново */ }
  // Прежний выбор сфер становится ответом, который можно поменять.
  const open = openSpheres(s.profile, READY);
  const was = [...new Set(s.focus.map((f) => OLD[f]).filter((x) => x && open.includes(x)))];
  return { life: { ...EMPTY_LIFE, main: was[0] ?? open[0] ?? 'study', more: was.slice(1, 3) }, deep: {}, rows: [], loose: true };
}

type Step = { id: string; ask?: Ask; sphere?: SphereId };
function steps(d: Draft, open: SphereId[], minor: boolean): Step[] {
  const l = d.life;
  const works = l.busy.some((b) => USUAL[b]);
  return [
    ...(open.length > 1 ? [{ id: 'main' }] : []),
    { id: 'busy' }, ...(works ? [{ id: 'week' }, { id: 'ride' }] : []), { id: 'home' }, { id: 'quiet' }, ...(open.includes('money') && !minor ? [{ id: 'money' }] : []),
    { id: 'sleep' }, { id: 'peak' }, { id: 'minutes' }, ...(open.length > 1 ? [{ id: 'more' }] : []), { id: 'quits' },
    ...[l.main, ...l.more].filter((x) => open.includes(x)).flatMap((sphere, i) => deepAsks(sphere, d.deep, i === 0, minor).map((ask) => ({ id: `${sphere}.${ask.id}`, ask, sphere }))),
  ];
}
const label = (list: Opt[], v: unknown) => list.find((o) => o.v === v)?.t ?? '';
/** Ответ словами для списка «Моя неделя». */
function said(d: Draft, st: Step): string {
  const l = d.life;
  if (st.ask && st.sphere) { const v = d.deep[st.sphere]?.[st.ask.id]; return Array.isArray(v) ? v.map((x) => label(st.ask!.options ?? [], x)).join(', ') : st.ask.type === 'date' && v ? new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long' }).format(new Date(`${v}T12:00`)) : label(st.ask.options ?? [], v); }
  switch (st.id) {
    case 'main': return sphereName(l.main);
    case 'busy': return l.busy.map((b) => label(BUSY, b)).join(', ');
    case 'week': return d.rows.length ? d.rows.map((r) => `${r.kind === 'study' ? 'учёба' : 'работа'} ${clock(r.from)}–${clock(r.to)}`).join(', ') : 'плавает';
    case 'ride': return l.ride.by === 'none' ? 'без дороги' : `${label(RIDE, l.ride.by)}, ${l.ride.min} мин`;
    case 'home': return label(HOME, l.home);
    case 'quiet': return l.quiet === null ? '' : l.quiet ? 'есть' : 'нет';
    case 'money': return label(MONEY, l.money);
    case 'sleep': return `${clock(l.bed)}–${clock(l.up)}`;
    case 'peak': return label(PEAK, l.peak);
    case 'minutes': return `${l.minutes} минут`;
    case 'more': return l.more.map(sphereName).join(', ') || 'пока только главная';
    case 'quits': return label(QUITS, l.quits);
    default: return '';
  }
}
const TITLE: Record<string, [string, string?]> = {
  main: ['Что сейчас важнее всего?', 'С этого начнём. Остальное добавим потом.'],
  busy: ['Чем занята твоя неделя?', 'Можно выбрать несколько.'],
  week: ['Во сколько учёба и работа?', 'Нажми на день, чтобы добавить или убрать его.'],
  ride: ['Как добираешься?', 'В дороге часто есть готовое свободное время.'],
  home: ['С кем живёшь?'],
  quiet: ['Есть где побыть в тишине?', 'Хотя бы полчаса, дома или рядом.'],
  money: ['Как с деньгами к концу месяца?', 'От этого зависят дела про деньги. Можно пропустить.'],
  sleep: ['Когда спишь?', 'Обычный день, примерно.'],
  peak: ['Когда больше сил?', 'Трудное поставим туда.'],
  minutes: ['Сколько минут в день можешь дать?', 'Займём не больше 60% этого времени: у жизни свои планы.'],
  more: ['Что ещё подтянуть?', 'До двух сфер. Подключим по одной со второй недели.'],
  quits: ['Из-за чего обычно бросаешь?', 'Учтём это сразу.'],
};
const RIDE: Opt[] = [{ v: 'transit', t: 'Автобус, метро, поезд' }, { v: 'passenger', t: 'Везут на машине' }, { v: 'drive', t: 'Веду машину', sub: 'Дел за рулём не будет никогда' }, { v: 'walk', t: 'Пешком' }, { v: 'none', t: 'Никуда не езжу' }];
const MINUTES = [10, 20, 30, 45, 60, 90];

/** now: пришли с карточки «Что дальше?», ответ применяем сразу, без списка ответов. */
export function Life({ step, now: apply }: { step?: string; now?: boolean }) {
  const s = useStore();
  const [d, setD] = useState<Draft>(first);
  const [edit] = useState(() => !!s.spheres);
  // Пришли из списка ответов: туда и вернёмся. Пришли по ссылке: список откроем сами, иначе ответ потеряется.
  const listed = useRef(false);
  if (!step) listed.current = true;
  const open = openSpheres(s.profile, READY);
  if (!open.length) { queueMicrotask(() => go('', true)); return null; }
  const minor = isMinor(s.profile!.age);
  const list = steps(d, open, minor);
  // Правку храним, только пока открыт экран: брошенная не должна выглядеть как настоящий ответ.
  const save = (nd: Draft) => { setD(nd); if (edit) return; try { localStorage.setItem(KEY, JSON.stringify(nd)); } catch { /* приватный режим */ } };
  const finish = (nd: Draft) => {
    const life = { ...nd.life, blocks: nd.loose ? [] : blocksOf(nd.rows), more: nd.life.more.filter((x) => open.includes(x) && x !== nd.life.main) };
    if (!nd.life.busy.some((b) => USUAL[b])) Object.assign(life, { blocks: [], ride: { by: 'none', min: 0, seat: false } });
    const old = getState().spheres;
    const chosen = [life.main, ...life.more];
    const today = dayKey(Date.now());
    localStorage.removeItem(KEY);
    setState((x) => ({
      // Отметки остаются. Сферу убрали: её методы уходят, а не висят в плане.
      spheres: { life, deep: nd.deep, start: old?.start ?? today, runs: old?.runs.filter((r) => chosen.includes(r.sphere)) ?? [], off: old?.off ?? [], today: null, asked: old?.asked ?? null, topics: old?.topics ?? [], words: old?.words ?? [], nights: chosen.includes('calm') ? old?.nights ?? [] : [], gauges: old?.gauges ?? [] },
      focus: x.focus.filter((f) => !OLD[f] || !READY.includes(OLD[f])),
    }));
    void navigator.storage?.persist?.();
    // Просрочка: сначала куда обратиться, план потом.
    const need = helpOf({ life, deep: nd.deep }, today, minor);
    go(need ? `help/${need}/first` : 'week/new', true);
  };
  if (!step) {
    if (!edit) { queueMicrotask(() => go(`life/${list[0].id}`, true)); return null; }
    return (
      <Screen>
        <TopBar onBack={() => { localStorage.removeItem(KEY); back('settings'); }} />
        <div className="head"><h1>Мои ответы о жизни</h1><p>Поменяй любой, и неделя соберётся заново. Отметки останутся.</p></div>
        <div className="card rows">{list.map((x) => <a key={x.id} className="row-link" href={`#/life/${x.id}`}><span>{x.ask?.t ?? TITLE[x.id][0]}<small className="mu">{said(d, x) || 'не указано'}</small></span><Icon n="next" s={18} /></a>)}</div>
        <div className="bottom"><button type="button" className="btn" onClick={() => finish(d)}>Собрать неделю заново</button></div>
      </Screen>
    );
  }
  const at = list.findIndex((x) => x.id === step);
  if (at < 0) { queueMicrotask(() => go(edit ? 'life' : `life/${list[0].id}`, true)); return null; }
  const now = list[at];
  const tail = apply ? '/now' : '';
  const next = (nd: Draft = d) => {
    save(nd);
    const after = steps(nd, open, minor);
    const i = after.findIndex((x) => x.id === step);
    // Правка одного ответа: дальше идём, только если от него появился новый вопрос без ответа.
    // Появилась новая учёба или работа: её часы приложение только угадало, просим проверить.
    if (edit && step === 'busy' && nd.rows.some((r) => !rowsOf(s.spheres!.life.blocks).some((x) => x.kind === r.kind))) { go('life/week', true); return; }
    // Снова экзамен, а дата старая: сразу спрашиваем новую.
    if (edit && step === 'study.goal' && nd.deep.study?.goal === 'exam' && nd.deep.study.date && daysLeft(nd.deep, dayKey(Date.now())) === null) { go(`life/study.date${tail}`, true); return; }
    if (edit) { const fresh = after.slice(i + 1).find((x) => !list.some((y) => y.id === x.id)); if (fresh) go(`life/${fresh.id}${tail}`, true); else if (apply) finish(nd); else if (listed.current) back('life'); else go('life', true); return; }
    if (after[i + 1]) go(`life/${after[i + 1].id}`); else finish(nd);
  };
  const life = (p: Partial<LifeData>) => ({ ...d, life: { ...d.life, ...p } });
  const [t, sub] = now.ask ? [now.ask.t, now.ask.sub] : TITLE[step];
  const last = !edit && at === list.length - 1;
  return (
    <Screen className="onb">
      <TopBar onBack={() => (edit ? back('life') : at ? back(`life/${list[at - 1].id}`) : back(''))} right={!edit && <small className="mu">{at + 1} из {list.length}</small>}>{!edit && <Steps n={at + 1} of={list.length} />}</TopBar>
      <div className="head"><h1>{t}</h1>{sub && <p>{sub}</p>}</div>
      <Body key={step} st={now} d={d} open={open} life={life} save={save} next={next} last={last} />
    </Screen>
  );
}

interface BodyProps { st: Step; d: Draft; open: SphereId[]; life: (p: Partial<LifeData>) => Draft; save: (d: Draft) => void; next: (d?: Draft) => void; last: boolean }
function Body({ st, d, open, life, save, next, last }: BodyProps) {
  const l = d.life;
  const Next = ({ off, t = 'Дальше' }: { off?: boolean; t?: string }) => <div className="bottom"><button type="button" className="btn" disabled={off} onClick={() => next()}>{last ? 'Собрать мою неделю' : t}</button></div>;
  const Skip = ({ clear }: { clear: Draft }) => <div className="bottom"><button type="button" className="btn-text" onClick={() => next(clear)}>Пропустить</button></div>;
  const one = <K extends keyof LifeData>(k: K, opts: Opt[]) => <>{opts.map((o) => <Option key={o.v} on={l[k] === o.v} title={o.t} sub={o.sub} onClick={() => next(life({ [k]: o.v }))} />)}<Skip clear={life({ [k]: null })} /></>;
  if (st.ask && st.sphere) {
    const { ask, sphere } = st;
    const v = d.deep[sphere]?.[ask.id];
    const put = (x: string | string[] | undefined): Draft => { const { [ask.id]: _, ...rest } = d.deep[sphere] ?? {}; return { ...d, deep: { ...d.deep, [sphere]: x === undefined ? rest : { ...rest, [ask.id]: x } } }; };
    if (ask.type === 'date') return (
      <>
        <label className="field">Дата<input type="date" min={dayKey(Date.now())} value={typeof v === 'string' ? v : ''} onChange={(e) => save(put(e.target.value || undefined))} /></label>
        <Next t={v ? 'Дальше' : 'Пока не знаю'} />
      </>
    );
    if (ask.type === 'many') {
      const on = Array.isArray(v) ? v : [];
      return <>{ask.options!.map((o) => <Option key={o.v} on={on.includes(o.v)} title={o.t} sub={o.sub} onClick={() => save(put(on.includes(o.v) ? on.filter((x) => x !== o.v) : [...on, o.v]))} />)}<Next t={on.length ? 'Дальше' : 'Ничего из этого'} /></>;
    }
    // Ответ спорит с прежним: остаёмся на вопросе и даём поменять или подтвердить.
    const odd = (nd: Draft) => clash(nd.life, nd.deep, st.id);
    return (
      <>
        {ask.options!.map((o) => <Option key={o.v} on={v === o.v} title={o.t} sub={o.sub} onClick={() => { const nd = put(o.v); if (odd(nd)) save(nd); else next(nd); }} />)}
        {odd(d) ? <><p className="note" role="status">{odd(d)}</p><Next t="Всё верно, дальше" />{ask.id !== 'goal' && <button type="button" className="btn-text" onClick={() => go(`life/${sphere}.goal`, true)}>Поменять цель</button>}</> : ask.id !== 'goal' && <Skip clear={put(undefined)} />}
      </>
    );
  }
  switch (st.id) {
    case 'main': return <>{open.map((id) => <Option key={id} on={l.main === id} icon={sphereIcon(ASK[id].name)} title={ASK[id].name} sub={ASK[id].ask} onClick={() => next(life({ main: id, more: l.more.filter((x) => x !== id) }))} />)}</>;
    case 'more': return <>{open.filter((x) => x !== l.main).map((id) => <Option key={id} on={l.more.includes(id)} icon={sphereIcon(ASK[id].name)} title={ASK[id].name} sub={ASK[id].ask} onClick={() => save(life({ more: l.more.includes(id) ? l.more.filter((x) => x !== id) : [...l.more, id].slice(-2) }))} />)}<Next t={l.more.length ? `Дальше, выбрано ${l.more.length}` : 'Пока только главное'} /></>;
    case 'busy': return (
      <>
        <div className="life-grid">{BUSY.map((o) => { const v = o.v as Busy, on = l.busy.includes(v); return <Option key={v} on={on} title={o.t} onClick={() => { const busy = on ? l.busy.filter((x) => x !== v) : [...l.busy, v]; save({ ...life({ busy }), rows: rowsFor(l.busy, busy, d.rows), loose: v !== 'shifts' && busy.includes('shifts') && d.loose }); }} />; })}</div>
        <Next t={l.busy.length ? 'Дальше' : 'Ничего из этого'} />
      </>
    );
    case 'week': return <WeekEdit d={d} save={save} next={<Next />} />;
    case 'ride': {
      const r = l.ride;
      const set = (p: Partial<LifeData['ride']>) => save(life({ ride: { ...r, ...p } }));
      return (
        <>
          {RIDE.map((o) => <Option key={o.v} on={r.by === o.v} title={o.t} sub={o.sub} onClick={() => (o.v === 'none' ? next(life({ ride: { by: 'none', min: 0, seat: false } })) : set({ by: o.v as Ride, min: r.min || 30, seat: o.v === 'passenger' || r.seat }))} />)}
          {r.by !== 'none' && <fieldset className="chips three"><legend>Сколько минут в одну сторону?</legend><div>{MINUTES.map((m) => <button type="button" key={m} aria-pressed={r.min === m} onClick={() => set({ min: m })}>{m}</button>)}</div></fieldset>}
          {r.by === 'transit' && <fieldset className="chips"><legend>Обычно сидишь?</legend><div><button type="button" aria-pressed={r.seat} onClick={() => set({ seat: true })}>Да</button><button type="button" aria-pressed={!r.seat} onClick={() => set({ seat: false })}>Чаще стою</button></div></fieldset>}
          {r.by !== 'none' && <Next />}
        </>
      );
    }
    case 'home': return one('home', HOME);
    case 'quiet': return <><Option on={l.quiet === true} title="Да" onClick={() => next(life({ quiet: true }))} /><Option on={l.quiet === false} title="Нет, вокруг шумно" onClick={() => next(life({ quiet: false }))} /><Skip clear={life({ quiet: null })} /></>;
    case 'money': return one('money', MONEY);
    case 'peak': return one('peak', PEAK);
    case 'quits': return <>{QUITS.map((o) => <Option key={o.v} on={l.quits === o.v} title={o.t} sub={o.sub} onClick={() => next(life({ quits: o.v as LifeData['quits'] }))} />)}<Skip clear={life({ quits: null })} /></>;
    case 'minutes': return <>{([[15, 'По делу на 5–9 минут'], [30, 'До 18 минут дел в день'], [60, 'До 36 минут дел в день']] as const).map(([m, x]) => <Option key={m} on={l.minutes === m} title={`${m} минут`} sub={x} onClick={() => next(life({ minutes: m }))} />)}</>;
    case 'sleep': return (
      <>
        <label className="field">Ложусь<input type="time" value={clock(l.bed)} onChange={(e) => e.target.value && save(life({ bed: minutesOf(e.target.value) }))} /></label>
        <label className="field">Встаю<input type="time" value={clock(l.up)} onChange={(e) => e.target.value && save(life({ up: minutesOf(e.target.value) }))} /></label>
        <Next />
      </>
    );
    default: return <Next />;
  }
}

function WeekEdit({ d, save, next }: { d: Draft; save: (d: Draft) => void; next: React.ReactNode }) {
  const set = (i: number, p: Partial<Row>) => save({ ...d, rows: d.rows.map((r, n) => (n === i ? { ...r, ...p } : r)) });
  /** День может быть только в одной строке того же дела: нажали здесь, там он снимается. */
  const days = (i: number, list: number[]) => save({ ...d, rows: d.rows.map((r, n) => (n === i ? { ...r, days: list } : r.kind === d.rows[i].kind ? { ...r, days: r.days.filter((x) => !list.includes(x)) } : r)) });
  const shifts = d.life.busy.includes('shifts');
  return (
    <>
      {shifts && <label className="check"><input type="checkbox" checked={d.loose} onChange={(e) => save({ ...d, loose: e.target.checked })} /><span>Смены каждый раз разные<small className="mu">Привяжем дела к подъёму и концу смены, а не к часам</small></span></label>}
      {!d.loose && d.rows.map((r, i) => (
        <section className="card col" key={i}>
          <div className="between"><h2>{r.kind === 'study' ? 'Учёба' : 'Работа'}</h2>{d.rows.filter((x) => x.kind === r.kind).length > 1 && <button type="button" className="ib flat" aria-label="Убрать строку" onClick={() => save({ ...d, rows: d.rows.filter((_, n) => n !== i) })}><Icon n="x" s={20} /></button>}</div>
          <DayPicker days={r.days} onChange={(x) => days(i, x)} label={r.kind === 'study' ? 'Дни учёбы' : 'Дни работы'} />
          <div className="two">
            <label className="field">С<input type="time" value={clock(r.from)} onChange={(e) => { if (!e.target.value) return; const from = minutesOf(e.target.value); const z = r.to % 1440; set(i, { from, to: z <= from ? z + 1440 : z }); }} /></label>
            <label className="field">До<input type="time" value={clock(r.to)} onChange={(e) => { if (!e.target.value) return; const z = minutesOf(e.target.value); set(i, { to: z <= r.from ? z + 1440 : z }); }} /></label>
          </div>
          {r.to > 1440 && <p className="note">Заканчивается на следующий день. Сон сдвинем на утро.</p>}
        </section>
      ))}
      {!d.loose && [...new Set(d.rows.map((r) => r.kind))].map((kind) => <button type="button" key={kind} className="btn-text" onClick={() => save({ ...d, rows: [...d.rows, { ...d.rows.find((r) => r.kind === kind)!, days: [] }] })}>{kind === 'study' ? 'Учёба в другие часы' : 'Работа в другие часы'}</button>)}
      {next}
    </>
  );
}
