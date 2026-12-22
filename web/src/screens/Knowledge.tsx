import { useState } from 'react';
import { card, exercise, CORE, kb, spheres, URGENT_CARDS, visibleCards, type Card, type ExerciseCard, type Expert, type KnowledgeCard } from '../content/kb';
import { isMinor } from '../domain/levels';
import { setState, useStore } from '../domain/store';
import { ExerciseMap, Thumb } from '../ui/BodyMap';
import { Icon, type IconName } from '../ui/icons';
import { CardRow, DraftBadge, Learn, Screen, TopBar } from '../ui/kit';
import { CallNow, Phones } from '../ui/Phones';
import { hasPhoto, Photo, PhotoCredit, PhotoHead } from '../ui/Photo';
import { Move } from '../ui/Move';
import { TakeButton } from '../ui/Practices';
import { back } from '../ui/router';
import { SphereGrid, SphereLink } from '../ui/SphereTiles';
import { Lesson } from './Lesson';
import { sphereIcon } from '../ui/sphereIcon';

const TOPICS: [string, IconName][] = [
  ['Упражнения для зала', 'gym'], ['Упражнения для дома', 'home'], ['Как тренироваться', 'list'], ['Тяжёлые тренировки', 'bolt'],
  ['Первые дни и безопасность', 'shield'], ['Питание', 'food'], ['Сон и восстановление', 'sleep'], ['Привычки', 'star'], ['Возвращение', 'ret'],
];
const norm = (s: string) => s.toLowerCase().replaceAll('ё', 'е');

/** О таком пишут своими словами, поэтому нужную карточку ставим первой без обычного поиска. */
const URGENT: [RegExp, string][] = [
  [/суицид|самоуби|не хочу жить|не хочется жить|не жить|умереть|покончить|убить себя|резать себя|порез|навредить себе/, 'emo-crisis'],
  [/бьет|бьют|избил|избива|насили|угрожа/, 'social-hurt'],
  [/шантаж|интимн/, 'social-blackmail'],
];
export function urgent(cards: Card[], q: string): Card[] {
  const id = URGENT.find(([r]) => r.test(norm(q)))?.[1];
  return cards.filter((c) => c.id === id);
}

/** Ищем по началу слов без окончаний: «болят колени» находит «боль в колене». */
export function search(cards: Card[], q: string): Card[] {
  const words = norm(q).split(/[^a-zа-я0-9]+/).filter((w) => w.length > 2).map((w) => w.slice(0, Math.max(3, Math.min(5, w.length - 2))));
  if (!words.length) return [];
  return cards
    .map((c) => {
      const head = norm(c.title);
      const body = norm(c.type === 'exercise' ? `${c.muscles} ${c.mistakes} ${c.cue}` : `${c.situation} ${c.why} ${c.action} ${c.topic}`);
      const has = (t: string, w: string) => t.startsWith(w) || t.includes(` ${w}`) || t.includes(`«${w}`);
      return { c, score: words.reduce((n, w) => n + (has(head, w) ? 3 : has(body, w) ? 1 : 0), 0) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 20)
    .map((x) => x.c);
}

const row = (c: Card) => <CardRow key={c.id} card={c} thumb={c.type === 'exercise' ? <Thumb id={c.id} /> : undefined} />;

/** Сколько сфер можно развивать одновременно, кроме тела. */
export const MAX_FOCUS = 2;
const useMinor = () => { const { profile } = useStore(); return !!profile && isMinor(profile.age); };
const enc = encodeURIComponent;

export function Knowledge() {
  const { focus } = useStore();
  const minor = useMinor();
  const [q, setQ] = useState('');
  const cards = visibleCards(minor);
  const first = urgent(cards, q);
  const found = [...first, ...search(cards, q).filter((c) => !first.includes(c))];
  const [core, ...rest] = spheres(minor);
  return (
    <Screen tabs="know">
      <h1>Сферы</h1>
      <label className="search"><Icon n="search" /><input type="search" aria-label="Поиск по карточкам" placeholder="Спина, тревога, долги, сон" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      {q.trim().length > 2 ? (
        found.length ? <div className="card rows">{found.map(row)}</div> : <p className="lead">Ничего не нашли. Попробуй одно слово, например «сон» или «спина».</p>
      ) : (
        <>
          <a className="sphere-main on-photo" href={`#/sphere/${enc(CORE)}`}>
            <Photo name={CORE} size="hero" /><b>{CORE}</b><small>{core.about}</small>
          </a>
<SphereGrid>{rest.map((s, i) => <SphereLink key={s.name} name={s.name} i={i + 1} on={focus.includes(s.name)} />)}</SphereGrid>
        </>
      )}
    </Screen>
  );
}

export function Topic({ sphere, topic }: { sphere: string; topic: string }) {
  const list = spheres(useMinor()).find((s) => s.name === sphere)?.cards.filter((c) => c.topic === topic) ?? [];
  return (
    <Screen>
      <TopBar onBack={() => back(`sphere/${enc(sphere)}`)}><small className="mu">{sphere}</small></TopBar>
      {hasPhoto(topic) ? <PhotoHead name={topic} /> : <h1>{topic}</h1>}
      {list.length ? <div className="card rows">{list.map(row)}</div> : <p className="lead">Здесь пусто.</p>}
      <PhotoCredit name={topic} />
    </Screen>
  );
}

const TOPIC_ICONS = new Map(TOPICS);

export function SphereScreen({ name }: { name: string }) {
  const { focus } = useStore();
  const s = spheres(useMinor()).find((x) => x.name === name);
  if (!s) return <Screen><TopBar onBack={() => back('know')} /><p className="lead">Такого раздела нет.</p></Screen>;
  const mine = focus.includes(name);
  const first = s.info ? s.cards[0] : undefined;
  const known = TOPICS.map(([t]) => t);
  const topics = [...new Set(s.cards.map((c) => c.topic))].sort((a, b) => known.indexOf(a) - known.indexOf(b));
  return (
    <Screen>
      <TopBar onBack={() => back('know')} />
      <div className="sphere-top">
        <PhotoHead name={name} about={s.about} />
        {s.info && s.cards.length > 0 && (
          <button type="button" className="pick" aria-pressed={mine} disabled={!mine && focus.length >= MAX_FOCUS}
            onClick={() => setState({ focus: mine ? focus.filter((f) => f !== name) : [...focus, name] })}>
            <Icon n={mine ? 'check' : 'plus'} s={18} w={2.4} />{mine ? 'Моя сфера' : focus.length >= MAX_FOCUS ? 'Уже выбрано две' : 'Развивать'}
          </button>
        )}
      </div>
      {first && (
        <a className="start-here rise" href={`#/card/${first.id}`}><span><small>Начни с этого</small><b>{first.title}</b></span><Icon n="next" s={24} w={2.4} /></a>
      )}
      {topics.length > 1 ? (
        <div className="topics">{topics.map((t) => (
          <a key={t} href={`#/know/${enc(name)}/${enc(t)}`}><span><Icon n={TOPIC_ICONS.get(t) ?? sphereIcon(t)} s={26} /><b>{s.cards.filter((c) => c.topic === t).length}</b></span>{t}</a>
        ))}</div>
      ) : s.cards.length > 0 ? <div className="card rows">{s.cards.filter((c) => c !== first).map(row)}</div>
        : <p className="lead">Карточки этой сферы готовим. Пока вот лучшая книга, с которой стоит начать.</p>}
      {s.cards.some((c) => c.id === 'emo-crisis') || name === 'Стресс' ? (
        <a className="alert" href="#/card/emo-crisis"><Icon n="warn" /><p>Если совсем тяжело, не оставайся с этим один. Открой помощь и номера.</p></a>
      ) : null}
      {s.info && (
        <>
          <section className="card col"><small className="mu">Главная книга</small><h2>{s.info.book}</h2></section>
          <section className="fact"><h2>Насколько можно верить</h2><p>{s.info.note}</p><Source url={s.info.evidence_url} title="Открыть источник" /></section>
        </>
      )}
      <Experts list={(s.info ?? kb.core_sphere).experts ?? []} />
      <PhotoCredit name={name} />
    </Screen>
  );
}

function Experts({ list }: { list: Expert[] }) {
  if (!list.length) return null;
  return (
    <section className="card col">
      <h2>На чьи работы опираемся</h2>
      {list.map((e) => (
        <div key={e.name}><b>{e.name}</b><p className="mu">{e.field}</p><Source url={kb.sources[e.source]?.url ?? e.source} title={e.work} /></div>
      ))}
      <p className="note">{kb.experts_note}</p>
    </section>
  );
}

const Source = ({ url, title }: { url: string; title: string }) => <a className="source" href={url} target="_blank" rel="noreferrer">{title}</a>;

export function CardScreen({ id }: { id: string }) {
  const { profile } = useStore();
  const minor = !!profile && isMinor(profile.age);
  const c = card(id);
  const ok = c && visibleCards(minor).includes(c);
  if (ok && c.type === 'knowledge' && c.sphere && !URGENT_CARDS.has(id)) return <Lesson key={id} c={c} minor={minor} />;
  return (
    <Screen>
      <TopBar onBack={() => back('know')}>{ok && <small className="mu">{c.sphere ?? c.topic}</small>}</TopBar>
      {!ok ? <p className="lead">Эта карточка недоступна.</p> : (
        <>
          <DraftBadge card={c} />
          {c.type === 'exercise' ? <ExerciseBody c={c} minor={minor} /> : <KnowledgeBody c={c} minor={minor} />}
        </>
      )}
    </Screen>
  );
}

export function Evidence({ c }: { c: Card }) {
  if (!c.evidence) return null;
  return (
    <section className="fact">
      <h2>Что известно</h2>
      <p>{c.evidence}</p>
      <small>Уровень доказательств: {c.evidence_level}</small>
      {c.sources.map((s) => <Source key={s} url={kb.sources[s].url} title={kb.sources[s].title} />)}
    </section>
  );
}

function Facts({ c, minor }: { c: Card; minor: boolean }) {
  return (
    <>
      <Evidence c={c} />
      {c.type === 'knowledge' && c.our_advice && <section className="advice"><h2>Наш совет</h2><p>{c.our_advice}</p></section>}
      {minor && c.teen && <section className="advice"><h2>До 18 лет</h2><p>{c.teen}</p></section>}
      {c.doctor && <section className="alert"><Icon n="warn" /><p><Phones text={c.doctor} /></p></section>}
    </>
  );
}

function KnowledgeBody({ c, minor }: { c: KnowledgeCard; minor: boolean }) {
  return (
    <>
      <div className="head"><h1>{c.title}</h1><p>{c.situation} {c.why}</p></div>
      <CallNow c={c} />
      <section className="do"><h2>Сделай</h2><p><Phones text={c.action} /></p></section>
      <TakeButton id={c.id} />
      {c.dont && <section className="card dont"><Icon n="x" /><p>{c.dont}</p></section>}
      <Facts c={c} minor={minor} />
    </>
  );
}

function ExerciseBody({ c, minor }: { c: ExerciseCard; minor: boolean }) {
  return (
    <>
      <div className="head"><h1>{c.title}</h1><p>{c.muscles}</p></div>
      <Move id={c.id} label={`Движение: ${c.title}`} />
      <section className="card ex-top"><ExerciseMap id={c.id} h={150} label={`Работают: ${c.muscles}`} /><b>{c.cue}</b></section>
      <section className="card">
        <dl className="tech-list">
          <dt>Встань</dt><dd>{c.setup}</dd>
          <dt>Двигайся</dt><dd>{c.movement}</dd>
          <dt>Дыши</dt><dd>{c.breathing}</dd>
          <dt>Ошибки</dt><dd>{c.mistakes}</dd>
          <dt>Легче</dt><dd>{c.easier}</dd>
          <dt>Тяжелее</dt><dd>{c.harder}</dd>
        </dl>
      </section>
      <Facts c={c} minor={minor} />
      {c.swaps.length > 0 && <section className="col"><h2>Чем заменить</h2>{c.swaps.map((s) => <Learn key={s} icon="swap" sub={exercise(s).muscles} title={exercise(s).title} to={`card/${s}`} />)}</section>}
    </>
  );
}
