import { useState } from 'react';
import { READY } from '../content/spheres';
import { kb, visibleCards } from '../content/kb';
import { OLD } from '../domain/spheres/ask';
import { method, programOf, weekNo } from '../domain/spheres/engine';
import { ageOf, openSpheres, sphereName } from '../domain/spheres/person';
import { plural } from '../domain/dates';
import { reserveDays } from '../domain/spheres/reserve';
import { MONEY_NOTE } from '../content/spheres/help';
import { known } from '../domain/spheres/topics';
import { SPHERE_IDS, type SphereId } from '../domain/spheres/types';
import { isMinor } from '../domain/levels';
import { useStore } from '../domain/store';
import { Icon } from '../ui/icons';
import { CardRow, Screen, TopBar } from '../ui/kit';
import { useToday } from '../ui/now';
import { Photo, PhotoCredit } from '../ui/Photo';
import { back, go } from '../ui/router';
import { usePacks, useSpheres } from '../ui/useSpheres';
import { MethodRow } from './Week';

/** Имена прежних сфер знаний, из которых собрана новая. */
export const oldNames = (id: SphereId) => Object.keys(OLD).filter((k) => OLD[k] === id);
const SHOWN = 6;

/** Сфера с программой: мой шаг, прогресс, потом все методы и карточки. */
export function PathScreen({ id }: { id: string }) {
  const now = useToday();
  const s = useStore();
  const x = useSpheres(now);
  const ok = SPHERE_IDS.includes(id as SphereId) && openSpheres(s.profile, READY).includes(id as SphereId);
  const sphere = id as SphereId;
  const packs = usePacks(ok ? [sphere] : []);
  const [all, setAll] = useState(false);
  if (!ok) return <Screen><TopBar onBack={() => back('know')} /><h1>Такого раздела нет</h1></Screen>;
  const minor = !!s.profile && isMinor(s.profile.age);
  const mine = !!x && [x.sp.life.main, ...x.sp.life.more].includes(sphere);
  const p = mine ? programOf(x.sp, x.ctx, sphere, x.day) : undefined;
  const runs = mine ? x.sp.runs.filter((r) => r.sphere === sphere) : [];
  const done = runs.reduce((n, r) => n + r.marks.filter((m) => m.r === 'done').length, 0);
  const days = reserveDays(s.cushion);
  const first = mine ? (x.ctx.packs[sphere]?.gauge ?? []).flatMap((g) => { const v = x.sp.gauges.find((y) => y.sphere === sphere && y.id === g.id)?.v; return v === undefined || v === null ? [] : [{ ...g, v }]; }) : [];
  const next = mine ? x.sp.today?.items.find((i) => i.sphere === sphere) : undefined;
  const list = packs?.[sphere]?.methods.filter((m) => m.min_age <= ageOf(s)) ?? [];
  const rest = list.filter((m) => !runs.some((r) => r.id === m.id));
  const cards = visibleCards(minor).filter((c) => c.sphere && OLD[c.sphere] === sphere);
  const photo = oldNames(sphere)[0];
  return (
    <Screen>
      <TopBar onBack={() => back('know')} />
      <header className="photo-head on-photo"><Photo name={photo} size="hero" /><h1>{sphereName(sphere)}</h1>{p && <p>{p.title}, неделя {Math.min(4, weekNo(x!.sp, x!.day) + 1)} из 4</p>}</header>
      {mine ? (
        <>
          {next && <a className="start-here rise" href={`#/method/${next.id}`}><span><small>Сегодня, {next.min} мин</small><b>{method(x.ctx.packs, next)?.title}</b></span><Icon n="next" s={24} w={2.4} /></a>}
          <section className="card between"><div><b className="ready-n">{done}</b><p className="mu">сделано с начала программы</p></div><a className="link" href="#/week/month">План на месяц</a></section>
          {sphere === 'study' && <a className="learn plain" href="#/exam"><Icon n="play" s={26} /><span><small>Тренажёр</small><b>Экзамен сегодня{x.sp.topics.length > 0 && `: помнишь ${known(x.sp.topics, x.day)} из ${x.sp.topics.length}`}</b></span><Icon n="next" s={20} /></a>}
          {sphere === 'money' && <a className="learn plain" href="#/tool/cushion"><Icon n="coin" s={26} /><span><small>Тренажёр</small><b>Запас жизни{days !== null && `: ${days} ${plural(days, 'день', 'дня', 'дней')}`}</b></span><Icon n="next" s={20} /></a>}
          {first.length > 0 && <section className="card rows"><h2 className="day-h">В начале</h2>{first.map((g) => <p className="row" key={g.id}><span>{g.t}</span><b>{g.v} {g.unit}</b></p>)}</section>}
          {runs.length > 0 && <section className="deeds"><h2>Сейчас в плане</h2>{runs.map((r) => { const m = method(x.ctx.packs, r); return m && <MethodRow key={r.id} m={m} sub={`${['Лёгкая версия', 'Обычная версия', 'Сложная версия'][r.level]}, ${m.levels[r.level].min} мин`} />; })}</section>}
        </>
      ) : <><p className="lead">{list.length} методов, которые встают в твою обычную неделю. Ответь на вопросы, и план соберётся сам.</p><button type="button" className="btn" onClick={() => go('life')}>{s.spheres ? 'Добавить в мою неделю' : 'Собрать мою неделю'}</button></>}
      {sphere === 'money' && !minor && <a className="learn" href="#/help/debt"><Icon n="shield" s={26} /><span><small>Просрочка, коллекторы</small><b>Куда обратиться, если долг не платится</b></span><Icon n="next" s={20} /></a>}
      <section className="card rows"><h2 className="day-h">Все методы</h2>{(all ? rest : rest.slice(0, SHOWN)).map((m) => <a className="row-link" key={m.id} href={`#/method/${m.id}`}><span>{m.title}<small className="mu">{m.trigger ?? `${m.levels[0].min}–${m.levels[2].min} мин`}</small></span><Icon n="next" s={18} /></a>)}</section>
      {!all && rest.length > SHOWN && <button type="button" className="btn second" onClick={() => setAll(true)}>Показать все {list.length}</button>}
      <details className="card hist"><summary><span>Почему это работает<small className="mu">Карточек: {cards.length}</small></span><Icon n="next" s={18} /></summary><div className="rows">{cards.map((c) => <CardRow key={c.id} card={c} />)}</div></details>
      <p className="note">{sphere === 'money' && `${MONEY_NOTE} `}{kb.experts_note}</p>
      <PhotoCredit name={photo} />
    </Screen>
  );
}
