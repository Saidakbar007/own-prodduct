import { EX } from '@baza/brain';
import { useMemo, useState } from 'react';
import { cardOf } from '../content/baza';
import { addDays, fmtDay, num, plural } from '../domain/dates';
import { canPull, outlook, dateOf, dateProblem, daysLeft, endPrep, guessMax, PEAK_SOURCES, peakClosed, peakLifts, planAhead, planDiff, RULES, startPeak, startPrep, type PeakDay, type PeakSet } from '../domain/peak';
import { dayKey } from '../domain/practices';
import { title } from '../domain/session';
import { getState, setState, useStore } from '../domain/store';
import type { State } from '../domain/types';
import { Thumb } from '../ui/BodyMap';
import { Icon } from '../ui/icons';
import { NumberField, Screen, Sheet, TopBar } from '../ui/kit';
import { useToday } from '../ui/now';
import { DayPlan } from '../ui/Practices';
import { back, go } from '../ui/router';
import { HurtsCard } from './Hurts';

const step = (s: State) => s.brain!.client.profile!.bar_jump || 2.5;
const kg = (x: number) => `${num(x)}\u00a0кг`;
const name = (ex: string) => title(cardOf(ex));
/** Словами, а не «5×3»: иначе непонятно, где подходы, а где повторы. */
function dose(x: PeakSet): string {
  if (x.off) return `пропускаем: ${x.off}`;
  if (x.tries) return `попытки ${x.tries.map(num).join(', ')} кг`;
  const reps = x.hi && x.hi !== x.reps ? `${x.reps}\u2060–\u2060${x.hi}` : `${x.reps}`;
  return `${x.kg ? `${kg(x.kg)}, ` : ''}${x.sets}\u00a0${plural(x.sets, 'подход', 'подхода', 'подходов')} по\u00a0${reps}${x.time ? ' с' : ''}`;
}
const leftText = (n: number) => (n ? `осталось ${n} ${plural(n, 'день', 'дня', 'дней')}` : 'это сегодня');
const when = (d: PeakDay) => fmtDay(dateOf(d.date));

/** Один день плана. was: каким он был до последнего отчёта, изменения показываем рядом. */
function Day({ d, was, open = false }: { d: PeakDay; was?: PeakDay; open?: boolean }) {
  const before = (x: PeakSet) => { const o = was?.items.find((i) => i.ex === x.ex); return o && dose(o) !== dose(x) ? dose(o) : ''; };
  const changed = d.items.some((x) => before(x)) || (was && was.items.length !== d.items.length);
  return (
    <details className="hist peak-day" open={open}>
      <summary><span><b>{d.name}</b><small className="mu">{when(d)}{changed ? ', изменили' : ''}</small></span><Icon n="next" s={18} /></summary>
      {d.items.map((x) => (
        <div className="peak-row" key={x.ex}><span>{name(x.ex)}{x.light && !x.note && <small className="mu">Легко и быстро</small>}{x.note && <small className="mu">{x.note}</small>}</span>
          <span>{before(x) && <s>{before(x)}</s>}<b>{dose(x)}</b></span></div>
      ))}
    </details>
  );
}

/** Честная оценка по каждому движению. */
function Outlooks({ s }: { s: State }) {
  return (
    <section className="card col">
      <h2>На что рассчитывать</h2>
      {s.peak!.lifts.map((l) => {
        const o = outlook(l, step(s));
        return (
          <div className="verdict" key={l.ex}><Thumb id={cardOf(l.ex)} /><p><b>{name(l.ex)}</b>
            <span>{l.mode === 'test' ? 'Сначала проба без боли, потом решим.' : `Реально ${kg(o.real)}${o.good > o.real ? `, в хороший день ${kg(o.good)}` : ''}`}</span>
            {l.goal && <span className="mu">Цель {kg(l.goal)}. {o.goal}</span>}</p></div>
        );
      })}
      <p className="note">Это расчёт по твоим подходам, а не обещание. После каждого отчёта он уточняется.</p>
    </section>
  );
}
const TRIES = [
  'Порядок: присед, жим, становая. Между попытками отдыхай 4–6 минут.',
  'Первая попытка это вес, который поднимешь даже в плохой день.',
  'Вторая шла с борьбой: в третьей возьми на 2,5 кг меньше. Не вышла: повтори тот же вес или закончи.',
  'Жми и приседай только с упорами или со страхующим. Заболело на разминке: в этом движении не проверяй максимум.',
];

export function PeakToday({ now, week, gear }: { now: number; week: React.ReactNode; gear: React.ReactNode }) {
  const s = useStore();
  const [bad, setBad] = useState('');
  const plan = useMemo(() => planAhead(s, now), [s, now]);
  const left = daysLeft(s.peak!, now);
  const [d] = plan;
  const due = d?.date === dayKey(now);
  // Сегодня уже тренировался: второй раз за день не зовём.
  const early = !due && canPull(d, now) && !s.workouts.some((w) => dayKey(w.endedAt) === dayKey(now));
  const log = () => { try { setState(startPeak(getState(), null, Date.now())); go('report'); } catch (e) { setBad((e as Error).message); } };
  return (
    <Screen tabs="today">
      <header className="page-head"><h1>{!d ? 'День рекорда прошёл' : left === 0 && due ? 'Сегодня рекорды' : due ? 'Сегодня тренировка' : 'Сегодня отдых'}</h1>{gear}</header>
      {week}
      {d ? (
        <section className="card col">
          <div className="between"><h2>{d.name}</h2><small className="mark">{left ? `До рекорда ${left}\u00a0${plural(left, 'день', 'дня', 'дней')}` : 'День рекорда'}</small></div>
          {!due && <p className="mu">Ближайшая тренировка: {when(d)}</p>}
          {d.items.map((x) => <div className="peak-row" key={x.ex}><span>{name(x.ex)}{x.note && <small className="mu">{x.note}</small>}</span><b>{dose(x)}</b></div>)}
          {d.phase === 'record' && <ul className="plain">{TRIES.map((t) => <li key={t}>{t}</li>)}</ul>}
          {due && <button type="button" className="btn" onClick={() => go('check')}>Начать тренировку</button>}
          {early && <button type="button" className="btn second" onClick={() => go('check')}>Сделать её сегодня</button>}
          {(due || early) && <button type="button" className="btn-text" onClick={log}>Уже сделал. Записать всё разом</button>}
          {bad && <p className="note" role="alert">{bad}</p>}
        </section>
      ) : (
        <section className="card col"><h2>Подготовка закончилась</h2><p className="mu">Записи и веса остались. Вернись к обычной программе или назначь новый день.</p>
          <button type="button" className="btn" onClick={() => setState((x) => endPrep(x, Date.now(), false))}>Вернуться к программе</button></section>
      )}
      <HurtsCard list={s.hurts} />
      <a className="learn plain" href="#/peak"><Icon n="gym" s={26} /><span><small>Все дни, попытки и расчёт</small><b>Вся подготовка</b></span><Icon n="next" s={20} /></a>
      <DayPlan now={now} />
    </Screen>
  );
}

/** Итог тренировки в подготовке: что показал отчёт и как изменились оставшиеся дни. */
export function PeakReport({ now }: { now: number }) {
  const s = useStore();
  const { last } = s.peak!;
  const days = planDiff(s, now);
  return (
    <>
      <section className="card col"><h2>Что показал отчёт</h2>{last!.notes.map((n) => <div className="legal" key={n.t}><h3>{n.t}</h3><p>{n.d}</p></div>)}</section>
      <Outlooks s={s} />
      <section className="card col"><h2>Новый план до рекорда</h2>{days.map(({ day, was }, k) => <Day key={day.date} d={day} was={was} open={!k} />)}</section>
    </>
  );
}

const AGO = [[1, 'В этом месяце'], [0.9, '1–3 месяца назад'], [0.8, 'Раньше']] as const;
type Form = Record<string, { kg: number | null; reps: number | null; ago: number; goal: number | null }>;

export function PeakScreen() {
  const s = useStore();
  const now = useToday();
  const [ask, setAsk] = useState(false);
  if (s.peak) return (
    <Screen>
      <TopBar onBack={() => back('')} />
      <span className="draft">Черновик: сверено с исследованиями, тренер не проверял</span>
      <div className="head"><h1>Подготовка к рекорду</h1><p>{fmtDay(dateOf(s.peak.date))}, {leftText(daysLeft(s.peak, now))}. После каждого отчёта пересчитываем все оставшиеся дни.</p></div>
      <Outlooks s={s} />
      <section className="card col"><h2>План</h2>{planAhead(s, now).map((d, k) => <Day key={d.date} d={d} open={!k} />)}</section>
      <Rules />
      <button type="button" className="btn-text danger" disabled={!!s.active} onClick={() => setAsk(true)}>Закончить подготовку раньше</button>
      {ask && <Sheet title="Закончить подготовку" onClose={() => setAsk(false)}><h2>Закончить подготовку?</h2><p className="mu">Вернёмся к обычной программе. Записи и набранные веса останутся.</p>
        <button type="button" className="btn" onClick={() => { setState((x) => endPrep(x, Date.now(), false)); go('', true); }}>Закончить</button><button type="button" className="btn second" onClick={() => setAsk(false)}>Продолжить подготовку</button></Sheet>}
    </Screen>
  );
  return <Setup s={s} now={now} />;
}

const Rules = () => (
  <section className="card col">
    <h2>Как меняется план</h2>
    <ul className="plain">
      <li>Сделал больше или легко: веса и попытки растут, но не больше чем на 5% за раз.</li>
      <li>Подходы шли с борьбой или не хватило повторов: веса ниже, следующая тренировка короче.</li>
      <li>Мало спал или нет сил: в этот день вес на 5% меньше.</li>
      <li>Заболело: движение уходит из плана, потом проба с половиной веса, потом возвращение на 10% легче.</li>
      <li>Пропустил день: его не догоняем, план идёт по календарю.</li>
    </ul>
    {PEAK_SOURCES.map(([href, text]) => <a className="source" key={href} href={href} target="_blank" rel="noreferrer">{text}</a>)}
  </section>
);

function Setup({ s, now }: { s: State; now: number }) {
  const p = s.brain?.client.profile;
  const closed = peakClosed(p) || (!s.plan || !s.brain?.client.state ? 'Сначала выбери программу: из неё возьмём дни и подсобные упражнения.' : '');
  const [date, setDate] = useState('');
  const [on, setOn] = useState<string[]>([]);
  const [form, setForm] = useState<Form>(() => (closed ? {} : Object.fromEntries(peakLifts(p!).map(({ ex }) => { const g = guessMax(s, ex, now); return [ex, { kg: g?.kg ?? null, reps: g?.reps ?? 1, ago: 1, goal: p!.targets[ex]?.r === 1 ? p!.targets[ex].w : null }]; }))));
  const [bad, setBad] = useState('');
  if (closed) return <Screen><TopBar onBack={() => back('')} /><h1>Подготовка к рекорду</h1><p className="lead">{closed}</p></Screen>;
  const put = (ex: string, x: Partial<Form[string]>) => setForm({ ...form, [ex]: { ...form[ex], ...x } });
  const why = dateProblem(date, now);
  const empty = on.some((ex) => !form[ex].kg || !form[ex].reps);
  const wrong = on.some((ex) => (form[ex].reps ?? 1) > 10 || (form[ex].kg ?? 0) > 500);
  const ready = !why && on.length > 0 && !empty && !wrong && !s.active;
  const begin = () => {
    try {
      setState(startPrep(getState(), date, on.map((ex) => ({ ex, kg: form[ex].kg!, reps: form[ex].reps!, ago: form[ex].ago, goal: form[ex].goal })), Date.now()));
      scrollTo(0, 0);
    } catch (e) { setBad((e as Error).message); }
  };
  return (
    <Screen>
      <TopBar onBack={() => back('')} />
      <span className="draft">Черновик: сверено с исследованиями, тренер не проверял</span>
      <div className="head"><h1>Подготовка к рекорду</h1><p>Выбери день и движения. Составим план до этого дня и будем менять его после каждого твоего отчёта. Обычная программа подождёт.</p></div>
      <label className="field">День рекорда<input type="date" value={date} min={dayKey(addDays(now, RULES.days[0]))} max={dayKey(addDays(now, RULES.days[1]))} onChange={(e) => setDate(e.target.value)} /></label>
      {date && why && <p className="note" role="status">{why}</p>}
      <h2>Движения</h2>
      {peakLifts(p!).map(({ ex, closed: no }) => {
        const f = form[ex];
        const active = on.includes(ex);
        return (
          <section className="card col" key={ex}>
            <label className="check bare"><input type="checkbox" disabled={!!no} checked={active} onChange={(e) => setOn(e.target.checked ? [...on, ex].slice(-3) : on.filter((x) => x !== ex))} /><span>{EX[ex].name}{no && <small className="mu">Пока нельзя: {no}</small>}</span></label>
            {active && (
              <>
                <div className="lift"><span>Лучший тяжёлый подход</span>
                  <NumberField label={`${EX[ex].name}: вес, кг`} placeholder="кг" value={f.kg} onClear={() => put(ex, { kg: null })} onChange={(v) => put(ex, { kg: v || null })} />
                  <NumberField label={`${EX[ex].name}: повторы`} placeholder="раз" value={f.reps} onClear={() => put(ex, { reps: null })} onChange={(v) => put(ex, { reps: Math.round(v) || null })} /></div>
                <fieldset className="chips three"><legend>Когда это было?</legend><div>{AGO.map(([v, t]) => <button type="button" key={v} aria-pressed={f.ago === v} onClick={() => put(ex, { ago: v })}>{t}</button>)}</div></fieldset>
                <div className="lift"><span>Цель на раз<small className="mu">Необязательно</small></span><NumberField label={`${EX[ex].name}: цель, кг`} placeholder="кг" value={f.goal} onClear={() => put(ex, { goal: null })} onChange={(v) => put(ex, { goal: v || null })} /></div>
              </>
            )}
          </section>
        );
      })}
      {wrong && <p className="note" role="status">Проверь числа: до 500 кг и до 10 повторов.</p>}
      {s.active && <p className="note">Сначала закончи начатую тренировку.</p>}
      {bad && <p className="note" role="alert">{bad}</p>}
      <Rules />
      <div className="bottom"><button type="button" className="btn" disabled={!ready} onClick={begin}>{!date ? 'Выбери день' : why ? 'Другой день' : !on.length ? 'Выбери движение' : empty ? 'Впиши подход' : 'Составить план'}</button></div>
    </Screen>
  );
}
