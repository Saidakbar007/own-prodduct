import { useState } from 'react';
import { spheres } from '../content/kb';
import type { Group } from '../content/exerciseMeta';
import { fmtDay, num, plural } from '../domain/dates';
import { program } from '../domain/programs';
import { isMinor } from '../domain/levels';
import { bySphere } from '../domain/practices';
import { bestSet, groupGain, trends } from '../domain/progress';
import { position, title } from '../domain/session';
import { removeWorkout, useStore } from '../domain/store';
import { Barbell } from '../ui/Barbell';
import { Thumb } from '../ui/BodyMap';
import { Figure } from '../ui/Figure';
import { Screen, Sheet } from '../ui/kit';
import { BodyWeight } from '../ui/BodyWeight';
import { Rays } from '../ui/Rays';
import { Spark } from '../ui/Spark';
import { go } from '../ui/router';

const CALLS: [Group, string, string][] = [['arm', 'Плечи и руки', 'tl'], ['chest', 'Грудь', 'tr'], ['back', 'Спина', 'bl'], ['leg', 'Ноги', 'br']];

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
  const [now] = useState(() => Date.now());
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
  const list = trends(s.workouts);
  const gains = Object.fromEntries(CALLS.map(([g]) => [g, groupGain(list, g)])) as Record<Group, ReturnType<typeof groupGain>>;
  const shown = list.filter((t) => t.points.length > 1 && (!sel || t.group === sel)).sort((a, b) => b.gain / (b.first || 1) - a.gain / (a.first || 1));
  const pos = s.plan && position(s.plan, s.workouts);
  const history = [...s.workouts].reverse();
  const any = CALLS.some(([g]) => gains[g]);
  return (
    <>
      <section className="fig-stage" aria-label="Что стало сильнее">
        <div className="glow" />
        <Figure look={s.look} level={(g) => (sel ? (g === sel ? 1 : 0.12) : gains[g] ? 1 : 0.12)} alt="Фигура: подсвечены мышцы, которые стали сильнее" />
        {CALLS.map(([g, t, p]) => {
          const x = gains[g];
          return (
            <button type="button" key={g} className={`call ${p}`} aria-pressed={sel === g} onClick={() => setSel(sel === g ? null : g)}>
              <small>{t}</small>
              {x ? <span><b>+{num(x.gain)}</b> {x.unit}</span> : <span className="mu">{s.workouts.length ? 'как было' : 'впереди'}</span>}
            </button>
          );
        })}
      </section>
      {!any && <p className="lead">Мышцы загорятся, когда вырастет вес или число повторов. Для сравнения нужны хотя бы две одинаковые тренировки.</p>}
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
      {s.profile?.age === '18+' && <BodyWeight />}
      {history.length > 0 && (
        <section className="card col">
          <h2>История</h2>
          {(all ? history : history.slice(0, 5)).map((w) => {
            const n = w.items.flatMap((i) => i.sets).filter((x) => x.done).length;
            return (
              <details className="hist" key={w.id}>
                <summary><span><b>{program(w.programId).days[w.day].name}</b><small className="mu">{fmtDay(w.endedAt)}</small></span><small className="mu">{n} {plural(n, 'подход', 'подхода', 'подходов')}</small></summary>
                {w.id === confirm ? (
                  <div className="col"><p>Удалить эту тренировку? Блин за неё тоже снимется.</p>
                    <div className="pair"><button type="button" className="btn-s up" onClick={() => { removeWorkout(w.id); setConfirm(null); }}>Удалить</button><button type="button" className="btn-s up" onClick={() => setConfirm(null)}>Оставить</button></div></div>
                ) : <button type="button" className="btn-text" onClick={() => setConfirm(w.id)}>Удалить, если записал по ошибке</button>}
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
        <p key={w.id}><span className="mu">{fmtDay(w.endedAt)}</span><b>{sets.map((x) => (x.kg ? `${num(x.kg)}\u00a0×\u00a0${x.reps}` : x.reps)).join(', ')}</b></p>
      ))}</div>
      <button type="button" className="btn second" onClick={() => { onClose(); go(`card/${id}`); }}>Открыть технику</button>
      <button type="button" className="btn-text" onClick={onClose}>Закрыть</button>
    </Sheet>
  );
}
