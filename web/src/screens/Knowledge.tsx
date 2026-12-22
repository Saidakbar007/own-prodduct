import { useState } from 'react';
import { card, exercise, kb, visibleCards, visibleSpheres, type Card, type ExerciseCard, type KnowledgeCard } from '../content/kb';
import { isMinor } from '../domain/levels';
import { useStore } from '../domain/store';
import { ExerciseMap, Thumb } from '../ui/BodyMap';
import { Icon, type IconName } from '../ui/icons';
import { CardRow, DraftBadge, Learn, Screen, TopBar } from '../ui/kit';
import { back } from '../ui/router';

const TOPICS: [string, IconName][] = [
  ['Упражнения для зала', 'gym'], ['Упражнения для дома', 'home'], ['Как тренироваться', 'list'], ['Тяжёлые тренировки', 'bolt'],
  ['Первые дни и безопасность', 'shield'], ['Питание', 'food'], ['Сон и восстановление', 'sleep'], ['Привычки', 'star'], ['Возвращение', 'ret'],
];
const norm = (s: string) => s.toLowerCase().replaceAll('ё', 'е');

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

export function Knowledge() {
  const { profile } = useStore();
  const [q, setQ] = useState('');
  const minor = !!profile && isMinor(profile.age);
  const cards = visibleCards(minor);
  const found = search(cards, q);
  const topics = TOPICS.map(([t, i]) => ({ t, i, n: cards.filter((c) => c.topic === t).length })).filter((x) => x.n);
  return (
    <Screen tabs="know">
      <h1>Знания</h1>
      <label className="search"><Icon n="search" /><input type="search" aria-label="Поиск по карточкам" placeholder="Болит спина, что есть, как спать" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      {q.trim().length > 2 ? (
        found.length ? <div className="card rows">{found.map(row)}</div> : <p className="lead">Ничего не нашли. Попробуй одно слово, например «сон» или «спина».</p>
      ) : (
        <>
          <section className="col"><h2>Фитнес, {cards.length} карточек</h2>
            <div className="topics">{topics.map(({ t, i, n }) => (
              <a key={t} href={`#/know/${encodeURIComponent(t)}`}><span><Icon n={i} s={26} /><b>{n}</b></span>{t}</a>
            ))}</div>
          </section>
          <section className="col"><h2>Другие сферы жизни</h2>
            <p className="mu">Лучшая книга по каждой сфере и то, насколько ей можно верить. Карточки с действиями добавим следующими.</p>
            <div className="card rows">{visibleSpheres(minor).map((s) => (
              <a className="row-link" key={s.sphere} href={`#/sphere/${encodeURIComponent(s.sphere)}`}><span>{s.sphere}</span><Icon n="next" s={18} /></a>
            ))}</div>
          </section>
        </>
      )}
    </Screen>
  );
}

export function Topic({ topic }: { topic: string }) {
  const { profile } = useStore();
  const list = visibleCards(!!profile && isMinor(profile.age)).filter((c) => c.topic === topic);
  return (
    <Screen>
      <TopBar onBack={() => back('know')} />
      <h1>{topic}</h1>
      {list.length ? <div className="card rows">{list.map(row)}</div> : <p className="lead">Здесь пусто.</p>}
    </Screen>
  );
}

export function Sphere({ name }: { name: string }) {
  const { profile } = useStore();
  const s = visibleSpheres(!!profile && isMinor(profile.age)).find((x) => x.sphere === name);
  return (
    <Screen>
      <TopBar onBack={() => back('know')} />
      {!s ? <p className="lead">Такого раздела нет.</p> : (
        <>
          <h1>{s.sphere}</h1>
          <section className="card col"><small className="mu">С чего начать</small><h2>{s.book}</h2></section>
          <section className="fact"><h2>Насколько можно верить</h2><p>{s.note}</p><Source url={s.evidence_url} title="Открыть источник" /></section>
        </>
      )}
    </Screen>
  );
}

const Source = ({ url, title }: { url: string; title: string }) => <a className="source" href={url} target="_blank" rel="noreferrer">{title}</a>;

export function CardScreen({ id }: { id: string }) {
  const { profile } = useStore();
  const minor = !!profile && isMinor(profile.age);
  const c = card(id);
  const ok = c && visibleCards(minor).includes(c);
  return (
    <Screen>
      <TopBar onBack={() => back('know')}>{ok && <small className="mu">{c.topic}</small>}</TopBar>
      {!ok ? <p className="lead">Эта карточка недоступна.</p> : (
        <>
          <DraftBadge card={c} />
          {c.type === 'exercise' ? <ExerciseBody c={c} minor={minor} /> : <KnowledgeBody c={c} minor={minor} />}
        </>
      )}
    </Screen>
  );
}

function Facts({ c, minor }: { c: Card; minor: boolean }) {
  return (
    <>
      {c.evidence && (
        <section className="fact">
          <h2>Что известно</h2>
          <p>{c.evidence}</p>
          <small>Уровень доказательств: {c.evidence_level}</small>
          {c.sources.map((s) => <Source key={s} url={kb.sources[s].url} title={kb.sources[s].title} />)}
        </section>
      )}
      {c.type === 'knowledge' && c.our_advice && <section className="advice"><h2>Наш совет</h2><p>{c.our_advice}</p></section>}
      {minor && c.teen && <section className="advice"><h2>До 18 лет</h2><p>{c.teen}</p></section>}
      {c.doctor && <section className="alert"><Icon n="warn" /><p>{c.doctor}</p></section>}
    </>
  );
}

function KnowledgeBody({ c, minor }: { c: KnowledgeCard; minor: boolean }) {
  return (
    <>
      <div className="head"><h1>{c.title}</h1><p>{c.situation} {c.why}</p></div>
      <section className="do"><h2>Сделай</h2><p>{c.action}</p></section>
      {c.dont && <section className="card dont"><Icon n="x" /><p>{c.dont}</p></section>}
      <Facts c={c} minor={minor} />
    </>
  );
}

function ExerciseBody({ c, minor }: { c: ExerciseCard; minor: boolean }) {
  return (
    <>
      <div className="head"><h1>{c.title}</h1><p>{c.muscles}</p></div>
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
