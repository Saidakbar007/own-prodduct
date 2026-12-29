import { useEffect, useMemo, useState } from 'react';
import { EXERCISE_COUNT } from '../content/kb';
import { useToday } from '../ui/now';
import { cardOf } from '../content/baza';
import { card, exercise } from '../content/kb';
import { addDays, daysBetween, fmtDay, nextTraining, num, plural, sameDay, setsText, WEEKDAYS, weekday, weekOf } from '../domain/dates';
import { answerProposal, day as openDay, startLogged } from '../domain/brain';
import { canTrain, isMinor } from '../domain/levels';
import { trends } from '../domain/progress';
import { dayKey } from '../domain/practices';
import { isBaza, OWN, program } from '../domain/programs';
import { dayOf, isForgotten, planSession, position, runWorkouts, sessionKind, startWorkout, title } from '../domain/session';
import { getState, setState, useStore } from '../domain/store';
import type { Plan, Profile, SessionKind } from '../domain/types';
import { META, type Part } from '../content/exerciseMeta';
import { Barbell } from '../ui/Barbell';
import { BodyMap, Thumb } from '../ui/BodyMap';
import { dayPhoto, Photo } from '../ui/Photo';
import { DayPlan } from '../ui/Practices';
import { InstallHint } from '../ui/install';
import { Learn, Screen, Sheet } from '../ui/kit';
import { Icon } from '../ui/icons';
import { go } from '../ui/router';
import { HurtsCard } from './Hurts';
import { PeakToday } from './Peak';
import { finish } from './Workout';
import { READY } from '../content/spheres';
import { openSpheres } from '../domain/spheres/person';
import { NowScreen } from './Now';

export const Gear = () => <button type="button" className="ib" aria-label="Настройки" onClick={() => go('settings')}><Icon n="gear" /></button>;

export function begin(profile: Profile, plan: Plan, kind: SessionKind) {
  setState((s) => {
    // Долгий перерыв: недели считаем заново, а уже надетые блины остаются.
    const p = kind === 'restart' ? { ...plan, weekBase: runWorkouts(plan, s.workouts).length, lagging: null } : plan;
    return { plan: p, active: { workout: startWorkout(profile, p, s.workouts, kind, Date.now()), index: 0, rest: null } };
  });
  go('workout');
}

/** page: подробный экран тренировки, когда на «Сегодня» стоит план сфер. */
export function Today({ page = false }: { page?: boolean }) {
  const s = useStore();
  const now = useToday();
  const profile = s.profile!;
  if (s.spheres && !page && openSpheres(profile, READY).length) return <NowScreen />;
  if (profile.access === 'life') return page ? <Choose now={now} /> : <NoWeek now={now} />;
  if (profile.access !== 'program') return <NoProgram profile={profile} />;
  if (!s.plan) return <Choose now={now} />;
  if (s.peak && !s.active) return <PeakToday now={now} week={<Week plan={null} now={now} />} gear={<Gear />} />;
  if (isBaza(s.plan.programId)) return s.active ? <Running plan={s.plan} now={now} /> : <BazaDay plan={s.plan} now={now} />;
  return <WithPlan profile={profile} plan={s.plan} now={now} />;
}

function Running({ plan, now }: { plan: Plan; now: number }) {
  const a = useStore().active!;
  const sets = a.workout.items.flatMap((i) => i.sets);
  const forgotten = isForgotten(a.workout, now);
  return (
    <Screen tabs="today">
      <header className="page-head"><h1>{forgotten ? 'Тренировка не закрыта' : 'Тренировка идёт'}</h1><Gear /></header>
      <Week plan={plan} now={now} />
      <section className="card col">
        <h2>{title(a.workout.items[a.index].card)}</h2>
        <p className="mu">Сделано {sets.filter((x) => x.done).length} из {sets.length} подходов</p>
        {forgotten && <p className="mu">Похоже, её забыли закрыть. Засчитаем то, что сделано, или продолжай.</p>}
        <button type="button" className="btn" onClick={() => go('workout')}>Продолжить</button>
        <button type="button" className="btn second" onClick={() => go('report')}>Записать всё разом</button>
        {forgotten && <button type="button" className="btn second" onClick={() => finish()}>{sets.some((x) => x.done) ? 'Закончить и засчитать' : 'Отменить тренировку'}</button>}
      </section>
    </Screen>
  );
}

/** Пришёл за другой сферой и не закончил вопросы. */
function NoWeek({ now }: { now: number }) {
  return (
    <Screen tabs="today">
      <header className="page-head"><h1>Соберём неделю</h1><Gear /></header>
      <Week plan={null} now={now} />
      <section className="card col"><h2>Осталось ответить на вопросы</h2><p className="mu">Ответы сохранены. Продолжим с того же места.</p><button type="button" className="btn" onClick={() => go('life')}>Продолжить</button></section>
      <InstallHint />
    </Screen>
  );
}
/** Тем, кто тренируется: остальная жизнь одним планом. */
export function OfferWeek() {
  const s = useStore();
  if (s.spheres || !openSpheres(s.profile, READY).length) return null;
  return <a className="learn" href="#/life"><Icon n="compass" s={26} /><span><small>Новое, 4 минуты</small><b>Собрать мою неделю: сферы вокруг твоих дел</b></span><Icon n="next" s={20} /></a>;
}

/** Анкета есть, а программы нет: ещё не выбрали или прежняя перестала подходить. */
function Choose({ now }: { now: number }) {
  const s = useStore();
  const known = !!s.brain?.client.profile && canTrain(s.profile);
  return (
    <Screen tabs="today">
      <header className="page-head"><h1>Выбери программу</h1><Gear /></header>
      <Week plan={null} now={now} />
      <section className="card col">
        <h2>{known ? 'Ответы сохранены' : 'Начнём с вопросов'}</h2>
        <p className="mu">{known ? 'Осталось выбрать программу из подходящих. Прежние записи и веса на месте.' : 'По ответам подберём программу под твой опыт, инвентарь и дни.'}</p>
        <button type="button" className="btn" onClick={() => go(known ? 'programs/pick' : 'start/age')}>{known ? 'Посмотреть программы' : 'Ответить на вопросы'}</button>
      </section>
      <OfferWeek />
      <DayPlan now={now} />
      <InstallHint />
    </Screen>
  );
}

const dayTime = (d: string) => new Date(`${d}T12:00`).getTime();

/** День по новой базе: план, перерыв, предложения и следующая тренировка приходят из неё. */
function BazaDay({ plan, now }: { plan: Plan; now: number }) {
  const s = useStore();
  const [list, setList] = useState(false);
  const [bad, setBad] = useState('');
  const { patch, home } = useMemo(() => openDay(s, now), [s, now]);
  useEffect(() => { if (Object.keys(patch).length) setState(patch); }, [patch]);
  const p = program(plan.programId);
  const pos = position(plan, s.workouts);
  const st = (patch.brain ?? s.brain!).client.state;
  if (!st || !home.plan) return <Choose now={now} />;
  const today = home.plan;
  const items = today.items;
  const last = runWorkouts(plan, s.workouts).at(-1);
  const doneToday = !!last && sameDay(dayOf(last), now);
  const next = home.upcoming[0];
  const due = next?.date === dayKey(now);
  const proposal = st.proposal;
  const teen = isMinor(s.profile!.age);
  const barbell = (
    <section className="card col">
      <div className="between"><h2>Твоя штанга</h2><small className="mu">{Math.min(pos.done, pos.total)} из {pos.total}</small></div>
      <Barbell done={Math.min(pos.done, pos.total)} total={pos.total} perWeek={plan.days.length} next />
    </section>
  );
  const answer = (yes: boolean) => { try { setState(answerProposal(getState(), yes, now)); setBad(''); } catch (e) { setBad((e as Error).message); } };
  const offer = proposal && (
    <section className="card col">
      <h2>{pos.finished ? 'Программа пройдена' : 'Есть предложение'}</h2>
      <p>{proposal.text}</p>
      <button type="button" className="btn" onClick={() => answer(true)}>Перейти на «{proposal.name}»</button>
      <div className="pair"><button type="button" className="btn-text" onClick={() => go(`programs/${proposal.program}`)}>Посмотреть состав</button><button type="button" className="btn-text" onClick={() => answer(false)}>Остаться</button></div>
      {bad && <p className="note" role="alert">{bad}</p>}
    </section>
  );
  const nextRow = next && <section className="card between"><span>{doneToday ? 'Следующая' : 'Ближайшая'}: {next.name}, {fmtDay(dayTime(next.date))}, {plan.time}</span><a className="link" href="#/settings/plan">Сменить</a></section>;
  if (doneToday) return (
    <Screen tabs="today">
      <header className="page-head"><h1>На сегодня всё</h1><Gear /></header>
      <Week plan={plan} now={now} />
      {offer}
      {barbell}
      {nextRow}
      <OfferWeek />
      <DayPlan now={now} />
      <InstallHint />
    </Screen>
  );
  const parts = [...new Set(items.flatMap((i) => META[cardOf(i.ex)].parts))];
  const log = () => { try { setState(startLogged(getState(), Date.now())); go('report'); } catch (e) { setBad((e as Error).message); } };
  const sets = items.reduce((t, i) => t + i.sets.length, 0);
  return (
    <Screen tabs="today">
      <header className="page-head"><h1>{st.break_note ? 'С возвращением' : due ? 'Сегодня тренировка' : last ? 'Сегодня отдых' : 'Можно начинать'}</h1><Gear /></header>
      <Week plan={plan} now={now} />
      {st.break_note && <p className="lead">{st.break_note} Все блины на месте.</p>}
      {st.changes && st.changes.length > 0 && <section className="card col"><h2>План изменился</h2>{st.changes.map((x) => <p key={x}>{x}</p>)}</section>}
      <section className="train on-photo rise">
        <Photo name={dayPhoto(p.id, today.session)} size="hero" />
        <h2>{today.name}</h2>
        <p>{p.title}, неделя {today.week}{due ? `, начало в ${plan.time}` : ''}</p>
        <div className="metas">
          <div><b>{today.minutes}</b> минут</div>
          <div><b>{items.length}</b> {plural(items.length, 'упражнение', 'упражнения', 'упражнений')}</div>
          <div><b>{sets}</b> {plural(sets, 'подход', 'подхода', 'подходов')}</div>
        </div>
        {today.deload && <p>Лёгкая неделя: половина подходов и вес на 10% меньше.</p>}
        <button type="button" className={`btn${due || !last ? '' : ' second'}`} onClick={() => go('check')}>{due || !last ? 'Начать тренировку' : 'Потренироваться сегодня'}</button>
        <button type="button" className="btn-text" onClick={() => setList(true)}>Упражнения и мышцы</button>
      </section>
      <HurtsCard list={s.hurts} />
      {!due && last && nextRow}
      {offer}
      {pos.finished && !proposal && (
        <section className="card col"><h2>Программа пройдена</h2><p className="mu">Штанга собрана. Можно продолжать, пока растут веса, или выбрать следующую: веса перейдут с тобой.</p>
          <button type="button" className="btn" onClick={() => go('programs/pick')}>Выбрать следующую</button></section>
      )}
      <button type="button" className="learn plain" onClick={log}><Icon n="check" s={26} /><span><small>Без таймера и проверки самочувствия</small><b>Уже позанимался? Запиши всё разом</b></span><Icon n="next" s={20} /></button>
      {bad && !proposal && <p className="note" role="alert">{bad}</p>}
      <LastWeek plan={plan} now={now} />
      <OfferWeek />
      <DayPlan now={now} />
      {barbell}
      {due && <Learn icon="clock" sub="Перед тренировкой, 1 минута" {...before(p.beginner, teen, !!st.break_note)} />}
      <InstallHint />
      {list && (
        <Sheet title="Упражнения" onClose={() => setList(false)}>
          <h2>{today.name}</h2>
          <div className="maps"><BodyMap parts={parts as Part[]} side="front" h={164} label="Мышцы спереди" /><BodyMap parts={parts as Part[]} side="back" h={164} label="Мышцы сзади" /></div>
          <div className="rows">
            {items.map((i) => (
              <button type="button" className="row-link" key={i.key} onClick={() => { setList(false); go(`card/${cardOf(i.ex)}`); }}>
                <Thumb id={cardOf(i.ex)} /><span>{title(cardOf(i.ex))}{i.sets[0]?.w ? <small className="mu">{num(i.sets.at(-1)!.w!)} кг</small> : i.calibrate ? <small className="mu">Вес подберём</small> : null}</span>
                <small className="mu">{setsText(i.sets.length, `${i.lo === i.hi ? i.lo : `${i.lo}–${i.hi}`}${i.time ? ' с' : ''}`)}</small>
              </button>
            ))}
          </div>
          {plan.programId !== OWN && <button type="button" className="btn second" onClick={() => go(`programs/${plan.programId}`)}>Вся программа</button>}
          <button type="button" className="btn-text" onClick={() => setList(false)}>Закрыть</button>
        </Sheet>
      )}
    </Screen>
  );
}

/** Тем, кто начал старую программу: новая база не заменяет её сама. */
function NewBase({ child }: { child: boolean }) {
  if (child) return null;
  return (
    <a className="learn" href="#/start/age"><Icon n="gym" s={26} /><span><small>Новое: 67 программ и {EXERCISE_COUNT} {plural(EXERCISE_COUNT, 'упражнение', 'упражнения', 'упражнений')}</small><b>Подобрать точнее под тебя. Записи и веса останутся</b></span><Icon n="next" s={20} /></a>
  );
}

function WithPlan({ profile, plan, now }: { profile: Profile; plan: Plan; now: number }) {
  const s = useStore();
  const [list, setList] = useState(false);
  const [fullAnyway, setFull] = useState(false);
  const p = program(plan.programId);
  const pos = position(plan, s.workouts);
  const mine = runWorkouts(plan, s.workouts);
  const last = mine.at(-1);
  const doneToday = !!last && sameDay(dayOf(last), now);
  const trainingDay = plan.days.includes(weekday(now));
  const auto = sessionKind(plan, s.workouts, now);
  const kind: SessionKind = auto === 'short' && fullAnyway ? 'full' : auto;
  const effective = kind === 'restart' ? { ...plan, weekBase: mine.length } : plan;
  const epos = position(effective, s.workouts);

  if (s.active) return <Running plan={plan} now={now} />;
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
      <NewBase child={profile.age === 'u14'} />
      <OfferWeek />
      <DayPlan now={now} />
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
      <section className="train on-photo rise">
        <Photo name={dayPhoto(p.id, epos.day)} size="hero" />
        <h2>{p.days[epos.day].name}</h2>
        <p>Неделя {epos.week} из {p.weeks}{trainingDay ? `, начало в ${plan.time}` : ''}</p>
        <div className="metas">
          <div><b>{minutes}</b> минут</div>
          <div><b>{items.length}</b> {plural(items.length, 'упражнение', 'упражнения', 'упражнений')}</div>
          <div><b>{setsCount}</b> {plural(setsCount, 'подход', 'подхода', 'подходов')}</div>
        </div>
        <p>{kind === 'short' ? 'Первые два упражнения, вес на 10% меньше прошлого.' : p.weekNotes[epos.week - 1]}</p>
        <button type="button" className={`btn${trainingDay || !last || returning ? '' : ' second'}`} onClick={() => begin(profile, plan, kind)}>
          {trainingDay || !last || returning ? 'Начать тренировку' : 'Потренироваться сегодня'}
        </button>
        <button type="button" className="btn-text" onClick={() => setList(true)}>Упражнения и мышцы</button>
        {auto === 'short' && <button type="button" className="btn-text" onClick={() => setFull(!fullAnyway)}>{fullAnyway ? 'Вернуть короткую' : 'Хочу полную тренировку'}</button>}
      </section>
      {!returning && <LastWeek plan={plan} now={now} />}
      {epos.week >= 5 && epos.week <= 7 && !plan.lagging && !p.beginner && <Lagging plan={plan} />}
      <OfferWeek />
      <DayPlan now={now} />
      <NewBase child={profile.age === 'u14'} />
      {barbell}
      {(trainingDay || returning) && <Learn icon="clock" sub="Перед тренировкой, 1 минута" {...before(p.beginner, isMinor(profile.age), returning)} />}
      <InstallHint />
      {list && (
        <Sheet title="Упражнения" onClose={() => setList(false)}>
          <h2>{p.days[epos.day].name}</h2>
          <div className="maps"><BodyMap parts={parts as Part[]} side="front" h={164} label="Мышцы спереди" /><BodyMap parts={parts as Part[]} side="back" h={164} label="Мышцы сзади" /></div>
          <div className="rows">
            {items.map((i) => (
              <button type="button" className="row-link" key={i.slot} onClick={() => { setList(false); go(`card/${i.card}`); }}>
                <Thumb id={i.card} /><span>{exercise(i.card).title}</span>
                <small className="mu">{setsText(i.rx.sets, `${i.rx.lo === i.rx.hi ? i.rx.lo : `${i.rx.lo}–${i.rx.hi}`}${i.rx.unit === 'sec' ? ' с' : ''}`)}</small>
              </button>
            ))}
          </div>
          <button type="button" className="btn second" onClick={() => setList(false)}>Закрыть</button>
        </Sheet>
      )}
    </Screen>
  );
}

/** В начале недели коротко показываем прошлую. Только сделанное, без упрёков. */
function LastWeek({ plan, now }: { plan: Plan; now: number }) {
  const s = useStore();
  if (weekday(now) > 1) return null;
  const from = weekOf(addDays(now, -7))[0];
  const to = weekOf(now)[0];
  const trained = s.workouts.filter((w) => w.endedAt >= from && w.endedAt < to).length;
  const deeds = s.practices.reduce((n, p) => n + p.days.filter((d) => d >= dayKey(from) && d < dayKey(to)).length, 0);
  if (!trained && !deeds) return null;
  const parts = [trained && `${trained} ${plural(trained, 'тренировка', 'тренировки', 'тренировок')}`, deeds && `${deeds} ${plural(deeds, 'дело', 'дела', 'дел')} из сфер`].filter(Boolean);
  return <p className="lead">За прошлую неделю: {parts.join(' и ')}.{trained >= plan.days.length ? ' План выполнен целиком.' : ''}</p>;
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

export function Week({ plan, now }: { plan: Plan | null; now: number }) {
  const { workouts } = useStore();
  return (
    <div className="week" role="list" aria-label="Эта неделя">
      {weekOf(now).map((t, i) => {
        const did = workouts.some((w) => sameDay(dayOf(w), t));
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

function NoProgram({ profile }: { profile: Profile }) {
  const now = useToday();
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
      <OfferWeek />
      <DayPlan now={now} />
      <Learn icon="know" sub="Можно читать без программы" title="Все сферы и карточки" to="know" />
      <InstallHint />
    </Screen>
  );
}

function Finished({ plan, now }: { plan: Plan; now: number }) {
  const s = useStore();
  const pos = position(plan, s.workouts);
  const grown = trends(runWorkouts(plan, s.workouts)).filter((t) => t.gain > 0).sort((a, b) => Number(b.unit === 'кг') - Number(a.unit === 'кг') || b.gain / (b.first || 1) - a.gain / (a.first || 1)).slice(0, 4);
  return (
    <Screen tabs="today">
      <header className="page-head"><h1>Программа пройдена</h1><Gear /></header>
      <Week plan={null} now={now} />
      <section className="card col">
        <h2>Штанга собрана: {pos.done} {plural(pos.done, 'блин', 'блина', 'блинов')}</h2>
        <Barbell done={pos.done} total={pos.total} perWeek={plan.days.length} h={72} />
        {grown.length > 0 && <h2>Что выросло с первой недели</h2>}
        {grown.map((t) => <div className="change" key={t.card}><Thumb id={t.card} /><span>{title(t.card)}</span><b>+{num(t.gain)} {t.unit}</b></div>)}
        <p className="mu">Выбери следующую программу. Веса мы помним, начинать с нуля не придётся.</p>
        <button type="button" className="btn" onClick={() => go('start/age')}>Выбрать следующую</button>
        <button type="button" className="btn second" onClick={() => go('progress')}>Мой прогресс</button>
        <button type="button" className="btn-text" onClick={() => setState({ plan: { ...plan, runId: `r${Date.now()}`, weekBase: 0, halfFirstWeek: false, lagging: null } })}>Пройти эту ещё раз</button>
      </section>
      <OfferWeek />
      <DayPlan now={now} />
    </Screen>
  );
}
