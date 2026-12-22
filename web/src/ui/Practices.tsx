import { useState } from 'react';
import { card, sphereOf } from '../content/kb';
import { daysBetween, plural } from '../domain/dates';
import { isMinor } from '../domain/levels';
import { active, canTake, cardOfDay, dayKey, drop, MAX_PRACTICES, take, toggleDay } from '../domain/practices';
import { setState, useStore } from '../domain/store';
import { Icon } from './icons';
import { Learn } from './kit';
import { sphereIcon } from './sphereIcon';

/** Дела на сегодня из карточек. Пропуск ничего не обнуляет, считаем только сделанное. */
export function DayPlan({ now }: { now: number }) {
  const s = useStore();
  const minor = !!s.profile && isMinor(s.profile.age);
  const list = active(s.practices).filter((p) => card(p.card));
  const next = cardOfDay(minor, s.focus, list.map((p) => p.card), daysBetween(0, now));
  const today = dayKey(now);
  return (
    <>
      {list.length > 0 && (
        <section className="card col">
          <div className="between"><h2>Дела на сегодня</h2><small className="mu">{list.filter((p) => p.days.includes(today)).length} из {list.length}</small></div>
          <div className="rows">
            {list.map((p) => {
              const c = card(p.card)!;
              const on = p.days.includes(today);
              return (
                <div className="practice" key={p.card}>
                  <button type="button" className="tick" role="checkbox" aria-checked={on} aria-label={c.title}
                    onClick={() => setState((x) => ({ practices: toggleDay(x.practices, p.card, Date.now()) }))}>{on && <Icon n="check" s={20} w={2.6} />}</button>
                  <a href={`#/card/${p.card}`}><b>{c.title}</b><small className="mu">{sphereOf(c)}{p.days.length ? `, сделано ${p.days.length} ${plural(p.days.length, 'раз', 'раза', 'раз')}` : ''}</small></a>
                </div>
              );
            })}
          </div>
        </section>
      )}
      {next && list.length < MAX_PRACTICES && (
        <Learn icon={sphereIcon(next.sphere ?? next.topic)} sub={list.length ? 'Ещё одно полезное дело' : 'Возьми одно дело на каждый день'} title={next.title} to={`card/${next.id}`} />
      )}
    </>
  );
}

export function TakeButton({ id }: { id: string }) {
  const { practices } = useStore();
  const [full, setFull] = useState(false);
  const c = card(id);
  if (!c || !canTake(c)) return null;
  const on = active(practices).some((p) => p.card === id);
  if (on) return <button type="button" className="btn second" onClick={() => setState({ practices: drop(practices, id) })}><Icon n="check" s={20} />В плане. Убрать</button>;
  return (
    <>
      <button type="button" className="btn" onClick={() => {
        if (active(practices).length >= MAX_PRACTICES) setFull(true);
        else setState({ practices: take(practices, id, Date.now()) });
      }}>Делать каждый день</button>
      {full && <p className="note" role="status">В плане уже {MAX_PRACTICES} дела. Убери одно на экране его карточки, чтобы взять это.</p>}
    </>
  );
}
