import { useState } from 'react';
import { card, exercise, visibleCards } from '../content/kb';
import { daysBetween, fmtDay, nextTraining, plural, sameDay, WEEKDAYS, weekday, weekOf } from '../domain/dates';
import { isMinor } from '../domain/levels';
import { program } from '../domain/programs';
import { planSession, position, runWorkouts, sessionKind, startWorkout, title } from '../domain/session';
import { setState, useStore } from '../domain/store';
import type { Plan, Profile, SessionKind } from '../domain/types';
import { META, type Part } from '../content/exerciseMeta';
import { Barbell } from '../ui/Barbell';
import { BodyMap, Thumb } from '../ui/BodyMap';
import { InstallHint } from '../ui/install';
import { Learn, Screen, Sheet } from '../ui/kit';
import { Icon, type IconName } from '../ui/icons';
import { go } from '../ui/router';

const Gear = () => <button type="button" className="ib" aria-label="Настройки" onClick={() => go('settings')}><Icon n="gear" /></button>;

export function begin(profile: Profile, plan: Plan, kind: SessionKind) {
  setState((s) => {
    // Долгий перерыв: недели считаем заново, а уже надетые блины остаются.
    const p = kind === 'restart' ? { ...plan, weekBase: runWorkouts(plan, s.workouts).length, lagging: null } : plan;
    return { plan: p, active: { workout: startWorkout(profile, p, s.workouts, kind, Date.now()), index: 0, rest: null } };
  });
  go('workout');
}

export function Today() {
  const s = useStore();
  const [now] = useState(() => Date.now());
  const profile = s.profile!;
  if (!s.plan || profile.access !== 'program') return <NoProgram profile={profile} />;
  return <WithPlan profile={profile} plan={s.plan} now={now} />;
}

function WithPlan({ profile, plan, now }: { profile: Profile; plan: Plan; now: number }) {
  const s = useStore();
  const [list, setList] = useState(false);
  const [fullAnyway, setFull] = useState(false);
  const p = program(plan.programId);
  const pos = position(plan, s.workouts);
  const mine = runWorkouts(plan, s.workouts);
  const last = mine.at(-1);
  const doneToday = !!last && sameDay(last.endedAt, now);
  const trainingDay = plan.days.includes(weekday(now));
  const auto = sessionKind(plan, s.workouts, now);
  const kind: SessionKind = auto === 'short' && fullAnyway ? 'full' : auto;
  const effective = kind === 'restart' ? { ...plan, weekBase: mine.length } : plan;
  const epos = position(effective, s.workouts);

  if (s.active) {
    const a = s.active;
    const sets = a.workout.items.flatMap((i) => i.sets);
    return (
      <Screen tabs="today">
        <header className="page-head"><h1>Тренировка идёт</h1><Gear /></header>
        <Week plan={plan} now={now} />
        <section className="card col">
          <h2>{title(a.workout.items[a.index].card)}</h2>
          <p className="mu">Сделано {sets.filter((x) => x.done).length} из {sets.length} подходов</p>
          <button type="button" className="btn" onClick={() => go('workout')}>Продолжить</button>
        </section>
      </Screen>
    );
  }
  if (pos.finished) return <Finished plan={plan} now={now} />;

  const items = planSession(profile, effective, s.workouts, kind);
  const parts = [...new Set(items.flatMap((i) => META[i.card].parts))];
  const minutes = Math.round(items.reduce((t, i) => t + i.rx.sets * (i.rx.rest + 40), kind === 'full' ? 360 : 240) / 60 / 5) * 5;
  const setsCount = items.reduce((t, i) => t + i.rx.sets, 0);
  const next = nextTraining(plan.days, now);
  const barbell = (
    <section className="card col">
      <div className="between"><h2>Твоя штанга</h2><small className="mu">{pos.done} из {pos.total}</small></div>
      <Barbell done={pos.done} total={pos.total} perWeek={plan.days.length} next />
    </section>
  );

  if (doneToday) return (
    <Screen tabs="today">
      <header className="page-head"><h1>На сегодня всё</h1><Gear /></header>
      <Week plan={plan} now={now} />
      {barbell}
      {next && <section className="card between"><span>Следующая: {fmtDay(next)}, {plan.time}</span><a className="link" href="#/settings/plan">Сменить</a></section>}
      <Daily profile={profile} now={now} topics={['Сон и восстановление', 'Питание']} sub="Помогает восстановиться" />
      <InstallHint />
    </Screen>
  );

  const returning = kind !== 'full' || auto === 'short';
  const heading = returning ? 'С возвращением' : trainingDay ? 'Сегодня тренировка' : last || pos.done ? 'Сегодня отдых' : 'Можно начинать';
  const gap = last ? daysBetween(last.endedAt, now) : 0;
  return (
    <Screen tabs="today">
      <header className="page-head"><h1>{heading}</h1><Gear /></header>
      <Week plan={plan} now={now} />
      {returning && (
        <p className="lead">{auto === 'restart'
          ? `Прошло ${gap} ${plural(gap, 'день', 'дня', 'дней')}. Начнём с первой недели и половины прежнего веса, дальше быстро вернёшься. Все блины на месте.`
          : `Прошло ${gap} ${plural(gap, 'день', 'дня', 'дней')}. Сделай короткую тренировку, засчитаем как полную. Все блины на месте.`}</p>
      )}
      <section className="card col">
        <div className="between top">
          <div className="col">
            <div>
              <h2>{p.days[epos.day].name}</h2>
              <small className="mu">Неделя {epos.week} из {p.weeks}{trainingDay && <><br />Начало в {plan.time}</>}</small>
            </div>
            <div className="metas">
              <div><b>{minutes}</b> минут</div>
              <div><b>{items.length}</b> {plural(items.length, 'упражнение', 'упражнения', 'упражнений')}</div>
              <div><b>{setsCount}</b> {plural(setsCount, 'подход', 'подхода', 'подходов')}</div>
            </div>
          </div>
          <div className="maps"><BodyMap parts={parts as Part[]} side="front" h={164} label="Мышцы спереди" /><BodyMap parts={parts as Part[]} side="back" h={164} label="Мышцы сзади" /></div>
        </div>
        <p className="week-note">{kind === 'short' ? 'Первые два упражнения, вес на 10% меньше прошлого.' : p.weekNotes[epos.week - 1]}</p>
        <button type="button" className={`btn${trainingDay || !last || returning ? '' : ' second'}`} onClick={() => begin(profile, plan, kind)}>
          {trainingDay || !last || returning ? 'Начать тренировку' : 'Потренироваться сегодня'}
        </button>
        <button type="button" className="btn-text" onClick={() => setList(true)}>Посмотреть упражнения</button>
        {auto === 'short' && <button type="button" className="btn-text" onClick={() => setFull(!fullAnyway)}>{fullAnyway ? 'Вернуть короткую' : 'Хочу полную тренировку'}</button>}
      </section>
      {epos.week >= 5 && epos.week <= 7 && !plan.lagging && !p.beginner && <Lagging plan={plan} />}
      {barbell}
      {trainingDay || returning
        ? <Learn icon="clock" sub="Прочитай перед тренировкой, 1 минута" {...before(p.beginner, isMinor(profile.age), returning)} />
        : <Daily profile={profile} now={now} topics={['Сон и восстановление', 'Привычки', 'Питание']} sub="На день отдыха, 1 минута" />}
      <InstallHint />
      {list && (
        <Sheet title="Упражнения" onClose={() => setList(false)}>
          <h2>{p.days[epos.day].name}</h2>
          <div className="rows">
            {items.map((i) => (
              <button type="button" className="row-link" key={i.slot} onClick={() => { setList(false); go(`card/${i.card}`); }}>
                <Thumb id={i.card} /><span>{exercise(i.card).title}</span>
                <small className="mu">{i.rx.sets} × {i.rx.lo === i.rx.hi ? i.rx.lo : `${i.rx.lo}–${i.rx.hi}`}{i.rx.unit === 'sec' ? ' с' : ''}</small>
              </button>
            ))}
          </div>
          <button type="button" className="btn second" onClick={() => setList(false)}>Закрыть</button>
        </Sheet>
      )}
    </Screen>
  );
}

function before(beginner: boolean, minor: boolean, returning: boolean) {
  const id = returning ? 'missed-week' : beginner || minor ? 'warm-up' : 'warmup-heavy';
  return { title: card(id)!.title, to: `card/${id}` };
}

function Lagging({ plan }: { plan: Plan }) {
  const [open, setOpen] = useState(false);
  const p = program(plan.programId);
  const list = [...new Set(p.days.flatMap((d) => d.exercises.map((e) => e.card)))];
  return (
    <>
      <button type="button" className="learn plain" onClick={() => setOpen(true)}>
        <Icon n="plus" s={26} /><span><small>Недели 5–7</small><b>Выбери отстающее упражнение: добавим подход</b></span><Icon n="next" s={20} />
      </button>
      {open && (
        <Sheet title="Отстающее упражнение" onClose={() => setOpen(false)}>
          <h2>Какое упражнение отстаёт?</h2>
          <div className="rows">{list.map((id) => (
            <button type="button" className="row-link" key={id} onClick={() => { setState({ plan: { ...plan, lagging: id } }); setOpen(false); }}>
              <Thumb id={id} /><span>{title(id)}</span>
            </button>
          ))}</div>
        </Sheet>
      )}
    </>
  );
}

function Week({ plan, now }: { plan: Plan | null; now: number }) {
  const { workouts } = useStore();
  return (
    <div className="week" role="list" aria-label="Эта неделя">
      {weekOf(now).map((t, i) => {
        const did = workouts.some((w) => sameDay(w.endedAt, t));
        const planned = !!plan?.days.includes(i) && daysBetween(now, t) >= 0;
        const state = did ? 'тренировка сделана' : planned ? 'тренировка по плану' : 'отдых';
        return (
          <div key={t} role="listitem" className={sameDay(t, now) ? 'now' : ''} aria-label={`${fmtDay(t)}: ${state}`}>
            <small>{WEEKDAYS[i]}</small><b>{new Date(t).getDate()}</b><i className={did ? 'did' : planned ? 'plan' : ''} />
          </div>
        );
      })}
    </div>
  );
}

const TOPIC_ICON: Record<string, IconName> = { 'Сон и восстановление': 'sleep', Питание: 'food', Привычки: 'star' };

/** Одна карточка на день, меняется каждый день по кругу. */
function Daily({ profile, now, topics, sub }: { profile: Profile; now: number; topics: string[]; sub: string }) {
  const list = visibleCards(isMinor(profile.age)).filter((c) => topics.includes(c.topic) && c.level_from === 'новичок' && c.id !== 'ramadan');
  const c = list[daysBetween(0, now) % list.length];
  return <Learn icon={TOPIC_ICON[c.topic]} sub={sub} title={c.title} to={`card/${c.id}`} />;
}

function NoProgram({ profile }: { profile: Profile }) {
  const [now] = useState(() => Date.now());
  const child = profile.access === 'cards';
  return (
    <Screen tabs="today">
      <header className="page-head"><h1>{child ? 'Двигайся сегодня' : 'Сначала к врачу'}</h1><Gear /></header>
      <Week plan={null} now={now} />
      <section className="card col">
        {child ? (
          <>
            <h2>Час движения в день</h2>
            <p className="mu">Футбол, велосипед, танцы, плавание, догонялки. ВОЗ советует детям и подросткам час движения каждый день.</p>
            <button type="button" className="btn second" onClick={() => go('start/age')}>Взрослый рядом: открыть программу</button>
          </>
        ) : (
          <>
            <h2>Программа ждёт</h2>
            <p className="mu">Спроси у врача, какая нагрузка тебе подходит. Когда он разрешит, откроем программу.</p>
            <button type="button" className="btn" onClick={() => go('start/age')}>Врач разрешил нагрузку</button>
          </>
        )}
      </section>
      <Daily profile={profile} now={now} topics={['Сон и восстановление', 'Питание']} sub="На сегодня, 1 минута" />
      <Learn icon="know" sub="Можно читать без программы" title="Все карточки знаний" to="know" />
      <InstallHint />
    </Screen>
  );
}

function Finished({ plan, now }: { plan: Plan; now: number }) {
  const s = useStore();
  const pos = position(plan, s.workouts);
  return (
    <Screen tabs="today">
      <header className="page-head"><h1>Программа пройдена</h1><Gear /></header>
      <Week plan={null} now={now} />
      <section className="card col">
        <h2>Штанга собрана: {pos.done} {plural(pos.done, 'блин', 'блина', 'блинов')}</h2>
        <Barbell done={pos.done} total={pos.total} perWeek={plan.days.length} h={72} />
        <p className="mu">Посмотри, что изменилось с первой недели, и выбери следующую программу.</p>
        <button type="button" className="btn" onClick={() => go('start/age')}>Выбрать следующую</button>
        <button type="button" className="btn second" onClick={() => go('progress')}>Мой прогресс</button>
        <button type="button" className="btn-text" onClick={() => setState({ plan: { ...plan, runId: `r${Date.now()}`, weekBase: 0, halfFirstWeek: false, lagging: null } })}>Пройти эту ещё раз</button>
      </section>
    </Screen>
  );
}
