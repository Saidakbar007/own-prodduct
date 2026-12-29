import { useEffect, useState } from 'react';
import { WEEKDAYS, weekday } from '../domain/dates';
import { examOver } from '../domain/spheres/ask';
import { duration } from '../domain/spheres/council';
import { because, events, found, method, placeWeek, programOf, spheresOf, weekNo, whenText, type Ctx } from '../domain/spheres/engine';
import { sphereName } from '../domain/spheres/person';
import type { Item, Method, SpheresState } from '../domain/spheres/types';
import { clock } from '../domain/spheres/week';
import { useStore } from '../domain/store';
import { Icon } from '../ui/icons';
import { Screen, TopBar } from '../ui/kit';
import { useToday } from '../ui/now';
import { Photo } from '../ui/Photo';
import { ExamOver } from '../ui/ExamOver';
import { back, go } from '../ui/router';
import { useSpheres } from '../ui/useSpheres';
import { WeekGrid } from '../ui/WeekGrid';

/** «Пн, Ср, Пт, 08:20» или разные часы по дням. */
export function daysText(items: Item[]): string {
  const times = new Set(items.map((i) => i.at));
  const list = items.length === 7 ? 'Каждый день' : items.map((i) => WEEKDAYS[i.day]).join(', ');
  const [t] = times;
  return times.size === 1 && t !== null && t !== undefined ? `${list}, ${clock(t)}` : list;
}
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOOK = 1300, EACH = 1700;

export function WeekScreen({ page }: { page?: string }) {
  const now = useToday();
  const x = useSpheres(now);
  const s = useStore();
  if (!s.spheres) { queueMicrotask(() => go('', true)); return null; }
  if (!x) return <Screen><h1>Собираем неделю</h1></Screen>;
  return page === 'new' ? <Rebuild sp={x.sp} ctx={x.ctx} /> : <Plan sp={x.sp} ctx={x.ctx} day={x.day} now={now} month={page === 'month'} />;
}

/** Главный момент: сначала неделя как есть, потом дела по одному встают в свободные места. */
function Rebuild({ sp, ctx }: { sp: SpheresState; ctx: Ctx }) {
  const items = placeWeek(sp, ctx);
  const list = sp.runs.map((r) => method(ctx.packs, r)).filter((m): m is Method => !!m && items.some((i) => i.id === m.id));
  const [n, setN] = useState(() => (reduced() ? list.length + 1 : 0));
  const end = n > list.length;
  useEffect(() => { if (end) return; const t = setTimeout(() => setN(n + 1), n ? EACH : LOOK); return () => clearTimeout(t); }, [n, end]);
  const shown = new Set(list.slice(0, n).map((m) => m.id));
  const now = list[n - 1];
  const sum = found(sp, ctx, items);
  const own = now ? items.filter((i) => i.id === now.id) : [];
  return (
    <Screen className="rebuild">
      <h1>{end ? 'Твоя неделя, пересобранная' : n ? 'Ищем свободные места' : 'Вот твоя неделя'}</h1>
      <WeekGrid life={sp.life} train={ctx.train} items={end ? items : items.filter((i) => shown.has(i.id))} />
      {!end && <div className="rebuild-now" aria-live="polite">{now ? <div key={now.id} className="rise"><b>{now.title}</b><p>{daysText(own)}</p><p className="mu">{because(now, sp, ctx, sp.today!.day, own[0].moment)}</p></div> : <p className="lead">Сон, дела и дорога из твоих ответов.</p>}</div>}
      {end && (
        <>
          <p className="found rise"><span>Нашли <b>{duration(sum.free)}</b></span><span>Займём <b>{duration(sum.used)}</b></span></p>
          {list.map((m) => <MethodRow key={m.id} m={m} sub={daysText(items.filter((i) => i.id === m.id))} why={because(m, sp, ctx, sp.today!.day, items.find((i) => i.id === m.id)!.moment)} />)}
        </>
      )}
      <div className="bottom">{end ? <button type="button" className="btn" onClick={() => go('', true)}>К сегодняшнему дню</button> : <button type="button" className="btn second" onClick={() => setN(list.length + 1)}>Пропустить</button>}</div>
    </Screen>
  );
}
export function MethodRow({ m, sub, why }: { m: Method; sub: string; why?: string }) {
  return (
    <a className="deed-link card rise" href={`#/method/${m.id}`}>
      <span className="deed-photo"><Photo name={m.photo} size="tile" /></span>
      <span><b>{m.title}</b><small>{sub}</small>{why && <small className="mu">{why}</small>}</span><Icon n="next" s={18} />
    </a>
  );
}

const STAGES = [['Запуск', 'Привыкаем. Главное начать, а не сделать идеально.'], ['Закрепление', 'Те же дела и одно новое.'], ['Сложнее', 'Что получается, предложим усилить.'], ['Проверка', 'Ничего нового. Сравним с первым днём.']];
function Plan({ sp, ctx, day, now, month }: { sp: SpheresState; ctx: Ctx; day: string; now: number; month: boolean }) {
  const items = placeWeek(sp, ctx);
  const today = weekday(now);
  const week = weekNo(sp, day);
  const extra = events(sp, ctx);
  return (
    <Screen>
      <TopBar onBack={() => back('')} right={<a className="link" href="#/life">Мои ответы</a>} />
      <h1>{month ? 'Мой месяц' : 'Моя неделя'}</h1>
      <nav className="switch" aria-label="Вид плана"><a href="#/week" aria-current={month ? undefined : 'page'}>Неделя</a><a href="#/week/month" aria-current={month ? 'page' : undefined}>Месяц</a></nav>
      {month ? (
        <>
          {examOver(sp, day) && <ExamOver />}
          {spheresOf(sp, ctx.packs).filter((id) => id !== 'study' || !examOver(sp, day)).map((id) => { const p = programOf(sp, ctx, id, day); return p && <section className="card col" key={id}><small className="mu">{sphereName(id)}</small><h2>{p.title}</h2><p>{p.about}</p><p className="mu">На четвёртой неделе: {p.check[0].toLowerCase() + p.check.slice(1)}</p></section>; })}
          <ol className="stages">{STAGES.map(([t, x], i) => <li key={t} aria-current={i === Math.min(week, 3) ? 'step' : undefined}><b>{i + 1}</b><div><h2>{t}{i === Math.min(week, 3) && <small> сейчас</small>}</h2><p>{x}</p></div></li>)}</ol>
        </>
      ) : (
        <>
          {examOver(sp, day) && <ExamOver />}
          <WeekGrid life={sp.life} train={ctx.train} items={items} today={today} />
          {WEEKDAYS.map((t, d) => { const list = items.filter((i) => i.day === d); return (list.length > 0 || ctx.train?.days.includes(d)) && (
            <section className="card rows" key={t}><h2 className="day-h">{t}{d === today && <small className="mu"> сегодня</small>}</h2>
              {ctx.train?.days.includes(d) && <a className="row-link" href="#/train"><span>Тренировка<small className="mu">{clock(ctx.train.time)}, {ctx.train.min} мин</small></span><Icon n="next" s={18} /></a>}
              {list.map((i) => <a className="row-link" key={i.id} href={`#/method/${i.id}`}><span>{method(ctx.packs, i)!.title}<small className="mu">{whenText(i, sp.life)}, {i.min} мин</small></span><Icon n="next" s={18} /></a>)}
            </section>
          ); })}
          {extra.length > 0 && <section className="card rows"><h2 className="day-h">Если случится</h2>{extra.map((r) => { const m = method(ctx.packs, r)!; return <a className="row-link" key={r.id} href={`#/method/${r.id}`}><span>{m.trigger}<small className="mu">{m.title}</small></span><Icon n="next" s={18} /></a>; })}</section>}
        </>
      )}
    </Screen>
  );
}
