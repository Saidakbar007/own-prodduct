import { useEffect, useMemo, useState } from 'react';
import { plural } from '../domain/dates';
import { examOver, voice } from '../domain/spheres/ask';
import { council, duration, rescue, total, undoRescue } from '../domain/spheres/council';
import { canHarder, events, helpOf, LATE, mark, markOf, method, placeWeek, replan, setLevel, spheresOf, whenText } from '../domain/spheres/engine';
import { bodyToday, nextAsk, sphereName, type BodyToday } from '../domain/spheres/person';
import { addicted, cycleDone, needsGauge } from '../domain/spheres/gauge';
import { live } from '../domain/spheres/live';
import type { Item, SphereId } from '../domain/spheres/types';
import { wordOf } from '../domain/spheres/words';
import { clock, minutesOf } from '../domain/spheres/week';
import { dayKey } from '../domain/practices';
import { setState, useStore } from '../domain/store';
import { ExamOver } from '../ui/ExamOver';
import { Icon } from '../ui/icons';
import { InstallHint } from '../ui/install';
import { Screen, Sheet } from '../ui/kit';
import { useToday } from '../ui/now';
import { Photo } from '../ui/Photo';
import { DayPlan } from '../ui/Practices';
import { go } from '../ui/router';
import { update, useSpheres } from '../ui/useSpheres';
import { Gear, Week } from './Today';

const SLEEP = [[4, 'до 5'], [5, '5'], [6, '6'], [7, '7'], [8, '8'], [9, '9+']] as const;
const TIME = [[15, '15 мин'], [30, '30 мин'], [60, 'час'], [120, '2 часа']] as const;
const LEFT = [[10, '10 минут'], [20, '20 минут'], [40, '40 минут'], [0, 'Сегодня никак']] as const;

/** «Сегодня» для тех, у кого есть план сфер: одно дело сейчас, лента дня, тренировка внутри неё. */
export function NowScreen() {
  const now = useToday();
  const s = useStore();
  const x = useSpheres(now);
  const open = useMemo(() => bodyToday(s, now), [s, now]);
  useEffect(() => { if (open && Object.keys(open.patch).length) setState(open.patch); }, [open]);
  const [sheet, setSheet] = useState<'morning' | 'left' | null>(null);
  if (!x) return <Screen tabs="today"><header className="page-head"><h1>Сегодня</h1><Gear /></header></Screen>;
  const { sp, ctx, day } = x;
  const t = sp.today!;
  // После полуночи план ещё вчерашний, если его дело можно успеть. Тренировка нового дня подождёт утра.
  const night = day !== dayKey(now);
  const body = night && !s.active ? null : open;
  const minute = new Date(now).getHours() * 60 + new Date(now).getMinutes() + (night ? 1440 : 0);
  const undone = t.items.filter((i) => !markOf(sp, i.id, day));
  const next = undone.find((i) => i.at === null || i.at + i.min + LATE > minute) ?? undone[0];
  const trains = !!body?.due && (t.left === null ? t.council?.trainMin !== null : !!t.train) || !!body?.done;
  const trainMin = t.left !== null ? t.train ?? null : t.council ? t.council.trainMin : body?.due ? body.min : null;
  const bodyFirst = !!s.active || (!!body?.due && trains && (!next || (next.at ?? 0) > minutesOf(s.plan!.time)));
  const sum = total(sp, body?.due && trains ? trainMin : null);
  const planned = placeWeek(sp, ctx).length;
  const harder = sp.runs.find((r) => canHarder(sp, ctx, r));
  const question = nextAsk(sp, ctx, day);
  const left = undone.length + (body?.due && trains ? 1 : 0);
  /** Ответ меняет план сразу. Просрочка и зависимость: сначала экран помощи. */
  const tell = (id: SphereId, k: string, v: string | string[]) => {
    const minor = ctx.age < 18, was = helpOf(sp, day, minor);
    const q = { ...sp, asked: day, deep: { ...sp.deep, [id]: { ...sp.deep[id], [k]: v } } };
    const y = replan(q, ctx, day), m = t.council;
    update(() => (m && !y.today?.council && y.today?.left === null ? council(y, ctx, day, m, body?.training ?? null) : y));
    const need = helpOf(q, day, minor);
    if (need && need !== was) go(`help/${need}`);
  };
  return (
    <Screen tabs="today">
      <header className="page-head"><h1>{left ? 'Сегодня' : t.left === 0 ? 'Сегодня отдых' : 'На сегодня всё'}</h1><Gear /></header>
      <Week plan={s.plan} now={now} />
      {!t.council && t.left === null && left > 0 && <button type="button" className="learn plain" onClick={() => setSheet('morning')}><Icon n="people" s={26} /><span><small>Совет, 3 ответа</small><b>Как ты сегодня? Соберём день под тебя</b></span><Icon n="next" s={20} /></button>}
      {t.council && t.left === null && (
        <section className="card col council">
          {t.council.said.map((q) => <p key={q.who + q.text}><b>{voice(q.who)}</b>{q.text}</p>)}
          {!t.council.said.length && <p>День обычный, план не меняем.</p>}
          <div className="between"><b>Итог: {sum.text}</b><button type="button" className="link" onClick={() => setSheet('morning')}>Изменить</button></div>
        </section>
      )}
      {examOver(sp, day) && <ExamOver />}
      {t.news.map((n) => <p className="note" role="status" key={n}>{n}</p>)}
      {bodyFirst && body ? <NowBody body={body} active={!!s.active} time={s.plan!.time} min={trainMin ?? body.min} /> : next ? <NowItem item={next} sp={sp} ctx={ctx} late={next.at !== null && next.at + next.min + LATE < minute} /> : (
        <section className="card col"><h2>{t.left === 0 ? 'Завтра обычный день' : t.items.length ? 'Дела сделаны' : 'Сегодня без дел'}</h2><p className="mu">{t.left === 0 ? 'Пропущенное не копится.' : 'Остальное время твоё.'}</p><button type="button" className="btn second" onClick={() => go('week')}>Моя неделя</button></section>
      )}
      {(t.items.length > 0 || body?.due || body?.done) && (
        <section className="card rows line" aria-label="Дела дня">
          {[...t.items.map((i) => ({ at: i.at ?? 2000, el: <Line key={i.id} item={i} on={markOf(sp, i.id, day) === 'done'} title={method(ctx.packs, i)?.title ?? ''} when={whenText(i, sp.life)} day={day} /> })),
            ...(body && (body.due || body.done) ? [{ at: s.plan ? minutesOf(s.plan.time) : 0, el: (
              <div className="line-row" key="body"><a href="#/train"><span><b>{body.name || 'Тренировка'}</b><small className="mu">{body.done ? 'Тренировка сделана' : trains ? `${s.plan!.time}, ${trainMin} мин` : t.left === null ? 'Тренер предлагает перенести' : t.left ? 'Нужно хотя бы 30 минут. Очередь сохранится' : 'Переносим. Очередь сохранится'}</small></span></a>{body.done ? <span className="tick" role="img" aria-label="Сделано" aria-checked="true"><Icon n="check" s={22} w={2.8} /></span> : <a className="tick" href="#/train" aria-label="Открыть тренировку"><Icon n="next" s={20} /></a>}</div>
            ) }] : [])].sort((a, b) => a.at - b.at).map((q) => q.el)}
        </section>
      )}
      {left > 0 && t.left === null && <button type="button" className="btn second" onClick={() => setSheet('left')}>День пошёл не так</button>}
      {t.left !== null && <div className="pair wide"><button type="button" className="btn-s up" onClick={() => setSheet('left')}>Другое время</button><button type="button" className="btn-s up" onClick={() => update((q) => undoRescue(q, ctx, day, body?.training ?? null))}>Вернуть день</button></div>}
      {cycleDone(sp, day) && <a className="learn" href="#/proof"><Icon n="prog" s={26} /><span><small>Прошло 4 недели</small><b>Сравним, что изменилось</b></span><Icon n="next" s={20} /></a>}
      {!cycleDone(sp, day) && needsGauge(sp, ctx.packs) && <a className="learn plain" href={`#/gauge/${needsGauge(sp, ctx.packs)}`}><Icon n="prog" s={26} /><span><small>Точка отсчёта, 1 минута</small><b>Запомним, с чего начинаем. Через 4 недели сравним</b></span><Icon n="next" s={20} /></a>}
      {spheresOf(sp, ctx.packs).includes('character') && !addicted(sp) && !wordOf(sp, day)?.r && <a className="learn plain" href="#/word"><Icon n="compass" s={26} /><span><small>{wordOf(sp, day) ? 'Твоё слово. Вечером ответь' : 'Слово на сегодня'}</small><b>{wordOf(sp, day)?.t ?? 'Одно обещание себе, маленькое и честное'}</b></span><Icon n="next" s={20} /></a>}
      {harder && (
        <section className="card col"><h2>«{method(ctx.packs, harder)!.title}» получается</h2><p className="mu">Три раза подряд. Дальше так: {method(ctx.packs, harder)!.levels[harder.level + 1].do}</p>
          <div className="pair wide"><button type="button" className="btn-s up" onClick={() => update((q) => setLevel(q, harder.id, false))}>Оставить</button><button type="button" className="btn-s ac" onClick={() => update((q) => setLevel(q, harder.id, true))}>Сложнее</button></div></section>
      )}
      {events(sp, ctx).filter((r) => !t.items.some((i) => i.id === r.id)).map((r) => { const m = method(ctx.packs, r)!; return <a className="learn" key={r.id} href={`#/method/${r.id}`}><Icon n="bolt" s={26} /><span><small>{m.trigger}</small><b>{m.title}</b></span><Icon n="next" s={20} /></a>; })}
      {question && (
        <section className="card col"><small className="mu">Один вопрос, чтобы план был точнее</small><h2>{question.ask.t}</h2>
          <div className="filter">{question.ask.options!.map((o) => <button type="button" key={o.v} onClick={() => tell(question.sphere, question.ask.id, question.ask.type === 'many' ? [o.v] : o.v)}>{o.t}</button>)}</div>
          <button type="button" className="btn-text" onClick={() => update((q) => ({ ...q, asked: day }))}>Не сегодня</button></section>
      )}
      <div className="mini-grid">
        {spheresOf(sp, ctx.packs).map((id) => { const v = live(id, sp, s.cushion, day); return <a className="mini card" key={id} href={`#/${v.to}`}><small className="mu">{sphereName(id)}</small><b>{v.n}{v.of && <i>{v.of}</i>}</b><small>{v.t}</small></a>; })}
        <a className="mini card" href="#/week"><small className="mu">Моя неделя</small><b>{planned}</b><small>{plural(planned, 'дело', 'дела', 'дел')} в плане</small></a>
      </div>
      {(s.focus.length > 0 || s.practices.some((p) => p.active)) && <DayPlan now={now} />}
      <InstallHint />
      {sheet === 'morning' && <Morning onClose={() => setSheet(null)} was={t.council} onSave={(m) => { update((q) => ({ ...council(q, ctx, day, m, body?.training ?? null), nights: spheresOf(q, ctx.packs).includes('calm') ? [...q.nights.filter((n) => n.day !== day), { day, sleep: m.sleep, energy: m.energy }].slice(-28) : [] })); setSheet(null); }} />}
      {sheet === 'left' && (
        <Sheet title="День пошёл не так" onClose={() => setSheet(null)}>
          <h2>Сколько времени осталось?</h2><p className="mu">Соберём остаток заново. Пропущенное на завтра не переносится.</p>
          {LEFT.map(([v, n]) => <button type="button" className="option" key={v} onClick={() => { update((q) => rescue(q, ctx, day, v, body?.training ?? null)); setSheet(null); }}><span className="option-tx"><b>{n}</b></span></button>)}
          <button type="button" className="btn-text" onClick={() => setSheet(null)}>Отмена</button>
        </Sheet>
      )}
    </Screen>
  );
}

type X = NonNullable<ReturnType<typeof useSpheres>>;
/** late: время прошло, но дело ещё можно сделать, поэтому прежний час не показываем. */
function NowItem({ item, sp, ctx, late }: { item: Item; sp: X['sp']; ctx: X['ctx']; late: boolean }) {
  const m = method(ctx.packs, item);
  if (!m) return null;
  return (
    <section className="now-card on-photo rise">
      <Photo name={m.photo} size="hero" />
      <small>{late ? 'Ещё можно успеть сегодня' : whenText(item, sp.life)}</small>
      <h2>{m.title}</h2>
      <p>{m.levels[item.level].do}</p>
      <a className="btn" href={`#/method/${item.id}`}>Начать, {item.min} мин</a>
    </section>
  );
}
function NowBody({ body, active, time, min }: { body: BodyToday; active: boolean; time: string; min: number }) {
  return (
    <section className="now-card on-photo rise">
      <Photo name="body" size="hero" />
      <small>{active ? 'Уже идёт' : `${clock(minutesOf(time))}, тренировка`}</small>
      <h2>{body.name}</h2>
      <p>{active ? 'Записанные подходы на месте.' : `Около ${duration(min)}.`}</p>
      <a className="btn" href={active ? '#/workout' : '#/train'}>{active ? 'Продолжить' : 'К тренировке'}</a>
    </section>
  );
}
function Line({ item, on, title, when, day }: { item: Item; on: boolean; title: string; when: string; day: string }) {
  return (
    <div className="line-row">
      <a href={`#/method/${item.id}`}><span><b>{title}</b><small className="mu">{when}, {item.min} мин</small></span></a>
      <button type="button" className="tick" role="checkbox" aria-checked={on} aria-label={`Сделано: ${title}`} onClick={() => update((q) => mark(q, item.id, day, on ? null : 'done'))}><Icon n="check" s={22} w={on ? 2.8 : 1.9} /></button>
    </div>
  );
}

function Morning({ onClose, onSave, was }: { onClose: () => void; was: { sleep: number; energy: number; minutes: number } | null; onSave: (m: { sleep: number; energy: number; minutes: number }) => void }) {
  const [m, set] = useState<Partial<{ sleep: number; energy: number; minutes: number }>>(was ?? {});
  const ready = m.sleep !== undefined && m.energy !== undefined && m.minutes !== undefined;
  const Row = ({ k, t, list }: { k: 'sleep' | 'energy' | 'minutes'; t: string; list: readonly (readonly [number, string])[] }) => (
    <fieldset className="scale morning"><legend>{t}</legend><div>{list.map(([v, n]) => <button type="button" key={v} aria-pressed={m[k] === v} onClick={() => set({ ...m, [k]: v })}>{n}</button>)}</div></fieldset>
  );
  return (
    <Sheet title="Как ты сегодня?" onClose={onClose}>
      <h2>Как ты сегодня?</h2>
      {Row({ k: 'sleep', t: 'Сколько часов сна?', list: SLEEP })}
      {Row({ k: 'energy', t: 'Сколько сил? 1 мало, 5 много', list: [1, 2, 3, 4, 5].map((n) => [n, String(n)] as const) })}
      {Row({ k: 'minutes', t: 'Сколько времени на себя?', list: TIME })}
      <button type="button" className="btn" disabled={!ready} onClick={() => onSave(m as { sleep: number; energy: number; minutes: number })}>Собрать день</button>
    </Sheet>
  );
}
