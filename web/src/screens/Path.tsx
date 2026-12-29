import { useState } from 'react';
import { READY } from '../content/spheres';
import { kb, visibleCards } from '../content/kb';
import { examOver, OLD } from '../domain/spheres/ask';
import { method, programOf, weekNo } from '../domain/spheres/engine';
import { ageOf, openSpheres, sphereName } from '../domain/spheres/person';
import { SPHERE_TOOL, TOOLS } from '../content/spheres/tools';
import { live } from '../domain/spheres/live';
import { MONEY_NOTE } from '../content/spheres/help';
import { SPHERE_IDS, type SphereId } from '../domain/spheres/types';
import { isMinor } from '../domain/levels';
import { useStore } from '../domain/store';
import { ExamOver } from '../ui/ExamOver';
import { Icon } from '../ui/icons';
import { CardRow, Screen, TopBar } from '../ui/kit';
import { useToday } from '../ui/now';
import { Photo, PhotoCredit } from '../ui/Photo';
import { back, go } from '../ui/router';
import { usePacks, useSpheres } from '../ui/useSpheres';
import { Safe } from '../ui/Safe';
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
  const over = mine && sphere === 'study' && examOver(x.sp, x.day);
  // План есть, но ещё читается: пустых чисел и чужих кнопок не показываем.
  const wait = !packs || (!x && !!s.spheres && [s.spheres.life.main, ...s.spheres.life.more].includes(sphere));
  const runs = mine ? x.sp.runs.filter((r) => r.sphere === sphere) : [];
  const done = runs.reduce((n, r) => n + r.marks.filter((m) => m.r === 'done').length, 0);
  const tool = TOOLS[SPHERE_TOOL[sphere]];
  const v = mine ? live(sphere, x.sp, s.cushion, x.day) : null;
  const first = mine ? (x.ctx.packs[sphere]?.gauge ?? []).flatMap((g) => { const v = x.sp.gauges.find((y) => y.sphere === sphere && y.id === g.id)?.v; return v === undefined || v === null ? [] : [{ ...g, v }]; }) : [];
  const next = mine ? x.sp.today?.items.find((i) => i.sphere === sphere) : undefined;
  const list = packs?.[sphere]?.methods.filter((m) => m.min_age <= ageOf(s)) ?? [];
  const rest = list.filter((m) => !runs.some((r) => r.id === m.id) && !m.only.some((f) => ['calm.signs:yes', 'character.habit:drink', 'character.habit:bets'].includes(f)));
  const cards = visibleCards(minor).filter((c) => c.sphere && OLD[c.sphere] === sphere);
  const photo = oldNames(sphere)[0];
  return (
    <Screen>
      <TopBar onBack={() => back('know')} />
      <header className="photo-head on-photo"><Photo name={photo} size="hero" /><h1>{sphereName(sphere)}</h1>{p && !over && <p>{p.title}, неделя {Math.min(4, weekNo(x!.sp, x!.day) + 1)} из 4</p>}</header>
      {wait ? <p className="mu" role="status">Открываем</p> : mine ? (
        <>
          {over && <ExamOver />}
          {next && <a className="start-here rise" href={`#/method/${next.id}`}><span><small>Сегодня, {next.min} мин</small><b>{method(x.ctx.packs, next)?.title}</b></span><Icon n="next" s={24} w={2.4} /></a>}
          <section className="card between wrap"><div><b className="ready-n">{v!.n}{v!.of}</b><p className="mu">{v!.t}. Всего сделано: {done}</p></div><a className="link" href="#/week/month">План на месяц</a></section>
          <a className="learn plain" href={`#/${tool.to}`}><Icon n={tool.icon} s={26} /><span><small>Тренажёр</small><b>{tool.name}</b></span><Icon n="next" s={20} /></a>
          {first.length > 0 && <section className="card rows"><h2 className="day-h">В начале</h2>{first.map((g) => <p className="row" key={g.id}><span>{g.t}</span><b>{g.v} {g.unit}</b></p>)}</section>}
          {runs.length > 0 && <section className="deeds"><h2>Сейчас в плане</h2>{runs.map((r) => { const m = method(x.ctx.packs, r); return m && <MethodRow key={r.id} m={m} sub={`${['Лёгкая версия', 'Обычная версия', 'Сложная версия'][r.level]}, ${m.levels[r.level].min} мин`} />; })}</section>}
        </>
      ) : <><p className="lead">{list.length} методов, которые встают в твою обычную неделю. Ответь на вопросы, и план соберётся сам.</p><button type="button" className="btn" onClick={() => go('life')}>{s.spheres ? 'Добавить в мою неделю' : 'Собрать мою неделю'}</button></>}
      {sphere === 'money' && !minor && <a className="learn" href="#/help/debt"><Icon n="shield" s={26} /><span><small>Просрочка, коллекторы</small><b>Куда обратиться, если долг не платится</b></span><Icon n="next" s={20} /></a>}
      {sphere === 'talk' && x?.sp.deep.talk?.goal === 'hard' && <Safe />}
      {sphere === 'character' && <a className="learn" href="#/help/habit"><Icon n="shield" s={26} /><span><small>Алкоголь, наркотики, ставки</small><b>Когда нужна помощь, а не сила воли</b></span><Icon n="next" s={20} /></a>}
      {sphere === 'career' && <a className="learn" href="#/method/career-no-prepay"><Icon n="warn" s={26} /><span><small>Ищешь работу</small><b>Просят деньги за работу? Это обман</b></span><Icon n="next" s={20} /></a>}
      {!wait && <section className="card rows"><h2 className="day-h">Все методы</h2>{(all ? rest : rest.slice(0, SHOWN)).map((m) => <a className="row-link" key={m.id} href={`#/method/${m.id}`}><span>{m.title}<small className="mu">{m.trigger ?? `${m.levels[0].min}–${m.levels[2].min} мин`}</small></span><Icon n="next" s={18} /></a>)}</section>}
      {!all && rest.length > SHOWN && <button type="button" className="btn second" onClick={() => setAll(true)}>Показать все {rest.length}</button>}
      <details className="card hist"><summary><span>Почему это работает<small className="mu">Карточек: {cards.length}</small></span><Icon n="next" s={18} /></summary><div className="rows">{cards.map((c) => <CardRow key={c.id} card={c} />)}</div></details>
      <p className="note">{sphere === 'money' && `${MONEY_NOTE} `}{kb.experts_note}</p>
      <PhotoCredit name={photo} />
    </Screen>
  );
}
