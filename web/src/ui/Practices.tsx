import { useState } from 'react';
import { card, sphereOf, visibleCards, type Card } from '../content/kb';
import { daysBetween } from '../domain/dates';
import { isMinor } from '../domain/levels';
import { active, canTake, cardOfDay, dayKey, drop, markToday, MAX_PRACTICES, take, unmarkToday } from '../domain/practices';
import { setState, useStore } from '../domain/store';
import { Icon } from './icons';
import { coverOf, Photo } from './Photo';

/** Дела на сегодня: взятые в план и по одному из выбранных сфер. Пропуск ничего не обнуляет. */
export function DayPlan({ now }: { now: number }) {
  const s = useStore();
  const minor = !!s.profile && isMinor(s.profile.age);
  const today = dayKey(now);
  const visible = visibleCards(minor);
  const mine = active(s.practices).map((p) => card(p.card)).filter((c) => !!c && visible.includes(c)) as Card[];
  const taken = mine.map((c) => c.id);
  const free = s.focus.filter((f) => !mine.some((c) => c.sphere === f));
  const extra = (free.length || mine.length ? free.map((f) => cardOfDay(minor, [f], taken, daysBetween(0, now))) : [cardOfDay(minor, [], [], daysBetween(0, now))]).filter((c) => !!c);
  const list = [...mine, ...extra];
  if (!list.length) return null;
  return (
    <section className="deeds">
      <h2>{!extra.length || (!s.focus.length && list.length > 1) ? 'Дела на сегодня' : s.focus.length ? 'И по одному делу из твоих сфер' : 'И одно полезное дело'}</h2>
      {list.map((c, i) => {
        const p = s.practices.find((x) => x.card === c.id);
        const on = !!p?.days.includes(today);
        return (
          <div className="deed card rise" key={c.id} style={{ '--i': i + 2 } as React.CSSProperties}>
            <a className="deed-link" href={`#/card/${c.id}`}>
              <span className="deed-photo"><Photo name={coverOf(c)} size="tile" /></span>
              <span><small className="mu">{sphereOf(c)}{p?.active ? ', каждый день' : ''}</small><b>{c.title}</b></span>
            </a>
            <button type="button" className="tick" role="checkbox" aria-checked={on} aria-label={`Сделано: ${c.title}`}
              onClick={() => setState((x) => ({ practices: on ? unmarkToday(x.practices, c.id, Date.now()) : markToday(x.practices, c.id, Date.now()) }))}><Icon n="check" s={22} w={on ? 2.8 : 1.9} /></button>
          </div>
        );
      })}
    </section>
  );
}

export function TakeButton({ id, second = false }: { id: string; second?: boolean }) {
  const { practices } = useStore();
  const [full, setFull] = useState(false);
  const c = card(id);
  if (!c || !canTake(c)) return null;
  const on = active(practices).some((p) => p.card === id);
  if (on) return <button type="button" className="btn second" onClick={() => setState({ practices: drop(practices, id) })}><Icon n="check" s={20} />В плане. Убрать</button>;
  return (
    <>
      <button type="button" className={`btn${second ? ' second' : ''}`} onClick={() => {
        if (active(practices).length >= MAX_PRACTICES) setFull(true);
        else setState({ practices: take(practices, id, Date.now()) });
      }}>Делать каждый день</button>
      {full && <p className="note" role="status">В плане уже {MAX_PRACTICES} дела. Убери одно на экране его карточки, чтобы взять это.</p>}
    </>
  );
}
