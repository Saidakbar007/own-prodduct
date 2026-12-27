import { expert, TOPICS } from '@baza/brain';
import { useMemo, useState } from 'react';
import { brainOf, needs } from '../content/baza';
import { ALIAS, KINDS, kindOf, type Kind } from '../content/machines';
import { META, type Group } from '../content/exerciseMeta';
import { exercise, visibleCards, type ExerciseCard } from '../content/kb';
import { isMinor } from '../domain/levels';
import { useStore } from '../domain/store';
import { Thumb } from '../ui/BodyMap';
import { Icon } from '../ui/icons';
import { Screen, TopBar } from '../ui/kit';
import { back, go } from '../ui/router';
import { Cite, Draft } from './Programs';

type Filter = Group | 'core' | 'move';
const FILTERS: [Filter, string][] = [['chest', 'Грудь'], ['back', 'Спина'], ['leg', 'Ноги'], ['arm', 'Плечи и руки'], ['core', 'Пресс'], ['move', 'Растяжка и кардио']];
const MOVE = new Set(['mob', 'balance', 'cond']);
const filterOf = (id: string): Filter => META[id].group ?? (MOVE.has(brainOf(id)?.slot ?? '') ? 'move' : 'core');
/** Десять наших упражнений в пакете не числятся: они со своим весом или гантелями. */
const gear = (id: string): Kind => { const e = brainOf(id); return e ? kindOf(e) : META[id].load === 'db' ? 'free' : META[id].load === 'machine' ? 'machine' : 'body'; };
const norm = (s: string) => s.toLowerCase().replaceAll('ё', 'е');
const PAGE = 40;

/** Список упражнений с поиском и группами мышц. Нужен каталогу и своей программе. */
export function ExerciseList({ ids, onPick, note }: { ids: string[]; onPick: (id: string) => void; note?: (id: string) => string }) {
  const [group, setGroup] = useState<Filter | null>(null);
  const [kind, setKind] = useState<Kind | null>(null);
  const [q, setQ] = useState('');
  const [n, setN] = useState(PAGE);
  const words = norm(q).split(/\s+/).filter(Boolean);
  const list = ids.filter((id) => (!group || filterOf(id) === group) && (!kind || gear(id) === kind) && words.every((w) => norm(`${exercise(id).title} ${exercise(id).muscles} ${ALIAS[gear(id)]}`).includes(w)));
  const kinds = useMemo(() => { const have = new Set(ids.map(gear)); return KINDS.filter(([k]) => have.has(k)); }, [ids]);
  return (
    <>
      <label className="search"><Icon n="search" /><input type="search" aria-label="Поиск упражнения" placeholder="Хаммер, кроссовер, жим" value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE); }} /></label>
      <div className="filter line" role="group" aria-label="Группа мышц">
        {FILTERS.map(([k, t]) => <button type="button" key={k} aria-pressed={group === k} onClick={() => { setGroup(group === k ? null : k); setN(PAGE); }}>{t}</button>)}
      </div>
      {kinds.length > 1 && (
        <div className="filter line" role="group" aria-label="На чём">
          {kinds.map(([k, t]) => <button type="button" key={k} aria-pressed={kind === k} onClick={() => { setKind(kind === k ? null : k); setN(PAGE); }}>{t}</button>)}
        </div>
      )}
      <p className="mu" role="status">{list.length ? `Нашли: ${list.length}` : 'Ничего не нашли. Попробуй одно слово, например «тяга».'}</p>
      {list.length > 0 && (
        <div className="card rows">
          {list.slice(0, n).map((id) => (
            <button type="button" className="row-link" key={id} onClick={() => onPick(id)}>
              <Thumb id={id} /><span>{exercise(id).title}<small className="mu">{note?.(id) ?? exercise(id).muscles}</small></span><Icon n="next" s={18} />
            </button>
          ))}
        </div>
      )}
      {list.length > n && <button type="button" className="btn-text" onClick={() => setN(n + PAGE)}>Показать ещё</button>}
    </>
  );
}

export function Exercises() {
  const { profile } = useStore();
  const minor = !!profile && isMinor(profile.age);
  const ids = useMemo(() => visibleCards(minor).filter((c): c is ExerciseCard => c.type === 'exercise').map((c) => c.id).sort((a, b) => exercise(a).title.localeCompare(exercise(b).title, 'ru')), [minor]);
  return (
    <Screen>
      <TopBar onBack={() => back('sphere/Тело')} />
      <h1>Упражнения</h1>
      <ExerciseList ids={ids} onPick={(id) => go(`card/${id}`)} note={(id) => { const e = brainOf(id); return `${exercise(id).muscles}${e && needs(e) ? `. ${needs(e)}` : ''}`; }} />
    </Screen>
  );
}

/** До 18 лет не показываем ответы о похудении и внешности: на эти темы есть общий запрет для подростков. */
const NOT_FOR_TEENS = new Set(['fatloss', 'glutes', 'women', 'men', 'cycle', 'max', 'failure', 'age']);

/** Готовые ответы с источниками. Поиск понимает вопрос своими словами. */
export function Ask({ id }: { id?: string }) {
  const { profile, brain } = useStore();
  const minor = !!profile && isMinor(profile.age);
  const [q, setQ] = useState('');
  // Личную строку считаем без болезней: их мы не храним, а общий щадящий режим назвал бы лишнее.
  const known = brain?.client.profile ? { ...brain.client.profile, health_flags: [] } : null;
  const list = expert.topics(known, brain?.client.state ?? null).filter((t) => !minor || !NOT_FOR_TEENS.has(t.id));
  const hit = useMemo(() => { try { return q.trim().length > 2 ? expert.find(q)?.id : undefined; } catch { return undefined; } }, [q]);
  const text = norm(q);
  const found = q.trim().length > 2 ? list.filter((t) => t.id === hit || norm(t.q).includes(text)).sort((a, b) => Number(b.id === hit) - Number(a.id === hit)) : list;
  const one = list.find((t) => t.id === id);
  if (id) return (
    <Screen>
      <TopBar onBack={() => back('ask')}>{one && <small className="mu">{one.group}</small>}</TopBar>
      {!one ? <p className="lead">Этот ответ недоступен.</p> : (
        <>
          <Draft />
          <h1>{one.q}</h1>
          {one.text.map((x) => <p key={x} className="lead">{x}</p>)}
          {one.me && <section className="advice"><h2>Для тебя</h2><p>{one.me}</p></section>}
          <section className="fact"><h2>На что опираемся</h2>{one.src.map((x) => <Cite key={x} id={x} />)}</section>
        </>
      )}
    </Screen>
  );
  const danger = /груд|обморок|сознани|задыха/.test(text) && /бол|дав|обморок|теря|задыха/.test(text);
  const groups = [...new Set(found.map((t) => t.group))];
  return (
    <Screen>
      <TopBar onBack={() => back('sphere/Тело')} />
      <h1>Вопросы и ответы</h1>
      <label className="search"><Icon n="search" /><input type="search" aria-label="Поиск ответа" placeholder="Болит колено, вес встал" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      {danger && <section className="alert"><Icon n="warn" /><p>Боль в груди, обморок, сильная одышка в покое: не тренируйся, вызывай скорую, 103 или 112.</p></section>}
      {!found.length && <p className="lead">Такого ответа пока нет. Поищи в карточках сферы или спроси тренера, а про здоровье врача.</p>}
      {groups.map((g) => (
        <section className="col" key={g}><h2>{g}</h2>
          <div className="card rows">{found.filter((t) => t.group === g).map((t) => <a className="row-link" key={t.id} href={`#/ask/${t.id}`}><span>{t.q}</span><Icon n="next" s={18} /></a>)}</div></section>
      ))}
    </Screen>
  );
}
export const ASK_COUNT = TOPICS.length;
