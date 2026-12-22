import { useState } from 'react';
import type { Group } from '../content/exerciseMeta';
import { fmtDay, num, plural } from '../domain/dates';
import { program } from '../domain/programs';
import { groupGain, trends } from '../domain/progress';
import { position, title } from '../domain/session';
import { useStore } from '../domain/store';
import { Barbell } from '../ui/Barbell';
import { Thumb } from '../ui/BodyMap';
import { Figure } from '../ui/Figure';
import { Screen } from '../ui/kit';

const CALLS: [Group, string, string][] = [['arm', 'Плечи и руки', 'tl'], ['chest', 'Грудь', 'tr'], ['back', 'Спина', 'bl'], ['leg', 'Ноги', 'br']];

export function Progress() {
  const s = useStore();
  const [sel, setSel] = useState<Group | null>(null);
  const [all, setAll] = useState(false);
  const list = trends(s.workouts);
  const gains = Object.fromEntries(CALLS.map(([g]) => [g, groupGain(list, g)])) as Record<Group, ReturnType<typeof groupGain>>;
  const shown = list.filter((t) => t.points.length > 1 && (!sel || t.group === sel)).sort((a, b) => b.gain / (b.first || 1) - a.gain / (a.first || 1));
  const pos = s.plan && position(s.plan, s.workouts);
  const history = [...s.workouts].reverse();
  const any = CALLS.some(([g]) => gains[g]);
  return (
    <Screen tabs="prog">
      <h1>Мой прогресс</h1>
      <section className="fig-stage" aria-label="Что стало сильнее">
        <div className="glow" />
        <Figure look={s.look} level={(g) => (sel ? (g === sel ? 1 : 0.12) : gains[g] ? 1 : 0.12)} alt="Фигура: подсвечены мышцы, которые стали сильнее" />
        {CALLS.map(([g, t, p]) => {
          const x = gains[g];
          return (
            <button type="button" key={g} className={`call ${p}`} aria-pressed={sel === g} onClick={() => setSel(sel === g ? null : g)}>
              <small>{t}</small>
              {x ? <span><b>+{num(x.gain)}</b> {x.unit}</span> : <span className="mu">{s.workouts.length ? 'пока ровно' : 'впереди'}</span>}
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
          {shown.map((t) => (
            <div className="trend" key={t.card}>
              <Thumb id={t.card} />
              <span><b>{title(t.card)}</b><small className="mu">Начал с {num(t.first)} {t.unit}</small></span>
              <Spark v={t.points} />
              <span className="trend-n"><b>{num(t.last)}</b> <small className="mu">{t.unit}</small></span>
            </div>
          ))}
        </section>
      )}
      {sel && !shown.length && <p className="lead">Для этой группы пока нет двух записей одного упражнения.</p>}
      {history.length > 0 && (
        <section className="card col">
          <h2>История</h2>
          {(all ? history : history.slice(0, 5)).map((w) => {
            const n = w.items.flatMap((i) => i.sets).filter((x) => x.done).length;
            return (
              <details className="hist" key={w.id}>
                <summary><span><b>{program(w.programId).days[w.day].name}</b><small className="mu">{fmtDay(w.endedAt)}</small></span><small className="mu">{n} {plural(n, 'подход', 'подхода', 'подходов')}</small></summary>
                {w.items.map((i) => {
                  const d = i.sets.filter((x) => x.done);
                  return d.length ? <p key={i.slot}><span>{title(i.card)}</span><span className="mu">{d.map((x) => (x.kg ? `${num(x.kg)} × ${x.reps}` : x.reps)).join(', ')}</span></p> : null;
                })}
              </details>
            );
          })}
          {!all && history.length > 5 && <button type="button" className="btn-text" onClick={() => setAll(true)}>Показать все {history.length}</button>}
        </section>
      )}
    </Screen>
  );
}

function Spark({ v }: { v: number[] }) {
  const min = Math.min(...v);
  const max = Math.max(...v);
  const pts = v.map((x, i) => [5 + (i * 50) / (v.length - 1), 32 - ((x - min) / (max - min || 1)) * 24] as const);
  const [x, y] = pts.at(-1)!;
  return (
    <svg className="spark" aria-hidden="true" width="60" height="40" viewBox="0 0 60 40">
      <path d={`M${pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}`} /><circle cx={x} cy={y} r="4" />
    </svg>
  );
}
