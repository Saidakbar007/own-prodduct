import { client, goals as engineGoals, LABELS } from '@baza/brain';
import { useMemo, useState } from 'react';
import { spheres } from '../content/kb';
import type { Group } from '../content/exerciseMeta';
import { fmtDay, num, plural } from '../domain/dates';
import { canReopen, reopenWorkout } from '../domain/brain';
import { program } from '../domain/programs';
import { isMinor } from '../domain/levels';
import { bySphere, dayKey } from '../domain/practices';
import { bestSet, groupGain, trends } from '../domain/progress';
import { dayOf, position, title } from '../domain/session';
import { getState, removeWorkout, setState, useStore } from '../domain/store';
import { Barbell } from '../ui/Barbell';
import { Thumb } from '../ui/BodyMap';
import { Icon } from '../ui/icons';
import { Screen, Sheet } from '../ui/kit';
import { BodyWeight } from '../ui/BodyWeight';
import { onPerson, Person, PersonCredit } from '../ui/Person';
import { useToday } from '../ui/now';
import { Rays } from '../ui/Rays';
import { Spark } from '../ui/Spark';
import { go } from '../ui/router';

const CALLS: [Group, string][] = [['arm', 'Плечи и руки'], ['chest', 'Грудь'], ['back', 'Спина'], ['leg', 'Ноги']];

export function Progress({ spheres: all, first }: { spheres: boolean; first?: string }) {
  return (
    <Screen tabs="prog">
      <h1>Мой прогресс</h1>
      <nav className="switch" aria-label="Что показать">
        <a href="#/progress" aria-current={all ? undefined : 'page'}>Тело</a>
        <a href="#/progress/spheres" aria-current={all ? 'page' : undefined}>Все сферы</a>
      </nav>
      {all ? <SphereProgress first={first} /> : <BodyProgress />}
    </Screen>
  );
}

function SphereProgress({ first }: { first?: string }) {
  const s = useStore();
  const now = useToday();
  const count = bySphere(s.practices, now, s.workouts);
  return <Rays first={first} data={spheres(!!s.profile && isMinor(s.profile.age)).map((x) => [x.name, count.get(x.name) ?? 0])} />;
}

function BodyProgress() {
  const s = useStore();
  const [sel, setSel] = useState<Group | null>(null);
  const [all, setAll] = useState(false);
  const [allEx, setAllEx] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [bad, setBad] = useState('');
  const list = trends(s.workouts);
  const gains = Object.fromEntries(CALLS.map(([g]) => [g, groupGain(list, g)])) as Record<Group, ReturnType<typeof groupGain>>;
  const shown = list.filter((t) => t.points.length > 1 && (!sel || t.group === sel)).sort((a, b) => b.gain / (b.first || 1) - a.gain / (a.first || 1));
  const pos = s.plan && position(s.plan, s.workouts);
  const today = dayKey(useToday());
  const volume = useMemo(() => (s.brain ? Object.entries(client.progress(s.brain.client, today).week_volume).sort((a, b) => b[1] - a[1]) : []), [s.brain, today]);
  const goals = Object.entries(s.brain?.client.profile?.targets ?? {}).filter(([, t]) => !t.done).map(([k, t]) => engineGoals.text(k, t)).join(', ');
  const history = [...s.workouts].reverse();
  const any = CALLS.some(([g]) => gains[g]);
  return (
    <>
      <section className="stage" aria-label="Что стало сильнее" style={onPerson(s.look)}>
        <Person look={s.look} group={sel} />
        <div>
          {CALLS.map(([g, t]) => {
            const x = gains[g];
            return (
              <button type="button" key={g} className="call" aria-pressed={sel === g} onClick={() => setSel(sel === g ? null : g)}>
                <small>{t}</small>
                {x ? <span><b>+{num(x.gain)}</b> {x.unit}</span> : <span className="mu">{s.workouts.length ? 'как было' : 'впереди'}</span>}
              </button>
            );
          })}
        </div>
      </section>
      {!any && <p className="lead">Здесь появятся цифры, когда вырастет вес или число повторов. Для сравнения нужны хотя бы две одинаковые тренировки.</p>}
      {pos && (
        <section className="card col">
          <div className="between"><h2>{pos.done} из {pos.total} тренировок</h2><small className="mu">Неделя {pos.week}</small></div>
          <Barbell done={pos.done} total={pos.total} perWeek={s.plan!.days.length} h={44} />
        </section>
      )}
      {shown.length > 0 && (
        <section className="card col">
          <h2>{sel ? CALLS.find(([g]) => g === sel)![1] : 'Упражнения'}</h2>
          {(allEx ? shown : shown.slice(0, 5)).map((t) => (
            <button type="button" className="trend" key={t.card} onClick={() => setOpen(t.card)}>
              <Thumb id={t.card} />
              <span><b>{title(t.card)}</b><small className="mu">{t.first ? `Начал с ${num(t.first)} ${t.unit}` : 'Начал без веса'}</small></span>
              <Spark v={t.points} />
              <span className="trend-n"><b>{num(t.last)}</b> <small className="mu">{t.unit}</small></span>
            </button>
          ))}
          {!allEx && shown.length > 5 && <button type="button" className="btn-text" onClick={() => setAllEx(true)}>Показать все упражнения, {shown.length}</button>}
        </section>
      )}
      {sel && !shown.length && <p className="lead">Для этой группы пока нет двух записей одного упражнения.</p>}
      {s.profile?.age === '18+' && s.brain?.client.state && (
        <a className="learn plain" href="#/goals"><Icon n="star" s={26} /><span><small>{goals ? 'Твои цели' : 'Например, жим лёжа 100 кг'}</small><b>{goals || 'Поставить цель в упражнении'}</b></span><Icon n="next" s={20} /></a>
      )}
      {volume.length > 0 && (
        <section className="card col">
          <h2>Подходы за 7 дней</h2>
          {volume.map(([m, n]) => <div className="vol" key={m}><span>{LABELS.muscles[m]}</span><div className="meter"><i style={{ width: `${(n / volume[0][1]) * 100}%` }} /></div><b>{num(n)}</b></div>)}
          <p className="note">Главная работа считается целиком, помощь за половину.</p>
        </section>
      )}
      {s.profile?.age === '18+' && <BodyWeight />}
      {history.length > 0 && (
        <section className="card col">
          <h2>История</h2>
          {bad && <p className="note" role="alert">{bad}</p>}
          {(all ? history : history.slice(0, 5)).map((w) => {
            const n = w.items.flatMap((i) => i.sets).filter((x) => x.done).length;
            return (
              <details className="hist" key={w.id}>
                <summary><span><b>{w.name ?? program(w.programId).days[w.day].name}</b><small className="mu">{fmtDay(dayOf(w))}</small></span><small className="mu">{n} {plural(n, 'подход', 'подхода', 'подходов')}</small></summary>
                {w.id === confirm ? (
                  <div className="col"><p>Удалить эту тренировку? Блин за неё тоже снимется{s.brain?.undo?.some((u) => u.id === w.id) ? ', веса вернутся к прежним' : ''}.</p>
                    <div className="pair"><button type="button" className="btn-s up" onClick={() => { removeWorkout(w.id); setConfirm(null); }}>Удалить</button><button type="button" className="btn-s up" onClick={() => setConfirm(null)}>Оставить</button></div></div>
                ) : <div className="pair">{canReopen(s, w) && <button type="button" className="btn-text" onClick={() => { try { setState(reopenWorkout(getState(), w)); go('workout'); } catch (e) { setBad((e as Error).message); } }}>Исправить подходы</button>}<button type="button" className="btn-text" onClick={() => setConfirm(w.id)}>Удалить</button></div>}
                {w.items.map((i) => {
                  const d = i.sets.filter((x) => x.done);
                  return d.length ? <p key={i.slot}><span>{title(i.card)}</span><span className="mu">{d.map((x) => (x.kg ? `${num(x.kg)}\u00a0×\u00a0${x.reps}` : x.reps)).join(', ')}</span></p> : null;
                })}
              </details>
            );
          })}
          {!all && history.length > 5 && <button type="button" className="btn-text" onClick={() => setAll(true)}>Показать все {history.length}</button>}
        </section>
      )}
      <PersonCredit look={s.look} group={sel} />
      {open && <ExerciseHistory id={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function ExerciseHistory({ id, onClose }: { id: string; onClose: () => void }) {
  const { workouts } = useStore();
  const rows = workouts.flatMap((w) => w.items.filter((i) => i.card === id && i.sets.some((x) => x.done)).map((i) => ({ w, sets: i.sets.filter((x) => x.done) }))).reverse();
  const best = bestSet(workouts, id);
  return (
    <Sheet title={title(id)} onClose={onClose}>
      <h2>{title(id)}</h2>
      {best && <p className="best"><small className="mu">Лучший подход</small><b>{num(best.kg)} кг × {best.reps}</b><small className="mu">{fmtDay(best.at)}</small></p>}
      <div className="rows hist-rows">{rows.map(({ w, sets }) => (
        <p key={w.id}><span className="mu">{fmtDay(dayOf(w))}</span><b>{sets.map((x) => (x.kg ? `${num(x.kg)}\u00a0×\u00a0${x.reps}` : x.reps)).join(', ')}</b></p>
      ))}</div>
      <button type="button" className="btn second" onClick={() => { onClose(); go(`card/${id}`); }}>Открыть технику</button>
      <button type="button" className="btn-text" onClick={onClose}>Закрыть</button>
    </Sheet>
  );
}
