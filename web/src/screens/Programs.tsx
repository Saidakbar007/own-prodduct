import { PROGRAM, PROGRAMS, SOURCES, type Session } from '@baza/brain';
import { useMemo, useState } from 'react';
import { cardOf } from '../content/baza';
import { catalog, catalogProgram, explain, isTeen, options, startProgram, teenProgram } from '../domain/brain';
import { plural, setsText } from '../domain/dates';
import { canTrain, isMinor } from '../domain/levels';
import { isBaza, OWN } from '../domain/programs';
import { position, title } from '../domain/session';
import { getState, setState, useStore } from '../domain/store';
import type { Brain } from '../domain/types';
import { Thumb } from '../ui/BodyMap';
import { Icon } from '../ui/icons';
import { Option, Screen, Sheet, TopBar } from '../ui/kit';
import { dayPhoto, Photo } from '../ui/Photo';
import { back, go } from '../ui/router';

export const Draft = () => <span className="draft">Черновик: ждёт проверки тренера</span>;
const times = (n: number) => `${n} ${plural(n, 'тренировка', 'тренировки', 'тренировок')} в неделю`;
const weeks = (n: number) => `${n} ${plural(n, 'неделя', 'недели', 'недель')}`;
const minutes = (s: { minutes: number }[]) => {
  const a = Math.min(...s.map((x) => x.minutes)), b = Math.max(...s.map((x) => x.minutes));
  return a === b ? `${a} минут` : `${a}–${b} минут`;
};

export function Programs({ page }: { page?: string }) {
  const { brain } = useStore();
  const known = brain?.client.profile;
  if (page === 'pick' && known) return <Pick b={brain!} />;
  if (page && page !== 'pick') return known ? <One key={page} b={brain!} id={page} /> : <Closed />;
  return <Catalog />;
}

/** Программа закрыта: анкеты ещё нет, ребёнок младше 14 или ждём врача. */
export function Closed() {
  const { profile } = useStore();
  const [t, text, label] = profile?.age === 'u14' ? ['Эти программы с 14 лет', 'До 14 лет программа одна, её открывает взрослый.', 'Взрослый рядом']
    : profile?.access === 'life' ? ['Сначала вопросы о тренировках', 'По ним подберём программу под твой опыт, здоровье и дни. План недели останется.', 'Ответить']
    : profile?.access === 'health' ? ['Сначала к врачу', 'Программу откроем, когда врач разрешит нагрузку. Карточки знаний можно читать сейчас.', 'Врач разрешил нагрузку']
      : ['Сначала несколько вопросов', 'Программу собираем под твой опыт, инвентарь и дни. Ответь на вопросы, и покажем состав с упражнениями.', 'Ответить на вопросы'];
  return (
    <Screen>
      <TopBar onBack={() => back('')} />
      <h1>{t}</h1>
      <p className="lead">{text}</p>
      <div className="bottom"><button type="button" className="btn" onClick={() => go('start/age')}>{label}</button></div>
    </Screen>
  );
}

/** Подбор после анкеты: лучшая программа крупно, остальные строками. */
function Pick({ b }: { b: Brain }) {
  const { plan, workouts } = useStore();
  const r = useMemo(() => options(b), [b]);
  const [all, setAll] = useState(false);
  const st = b.client.state;
  const teen = isTeen(b.client.profile!);
  const [top, ...rest] = r.options.filter((o) => o.id !== st?.program);
  const p = b.client.profile!;
  // Вес уже ниже нормы, а цель похудеть: говорим прямо и даём сменить.
  const thin = !teen && p.goal === 'cut' && p.weight_kg / (p.height_cm / 100) ** 2 < 18.5;
  const old = plan && !isBaza(plan.programId) && !position(plan, workouts).finished;
  return (
    <Screen>
      <TopBar onBack={() => back('')} />
      <div className="head"><h1>{st ? 'Остаться или сменить?' : 'Твоя программа'}</h1>
        <p>{st ? `${st.changes?.length ? 'Нынешнюю программу перестроили под твои ответы. ' : ''}Веса сохранятся, что бы ты ни выбрал.` : top ? `По твоим ответам подходит ${r.total}. Начни с первой.` : 'По этим ответам готовой программы не нашлось.'}</p></div>
      {thin && <section className="alert"><Icon n="warn" /><div className="col"><p>Для твоего роста вес уже низкий, и худеть сейчас вредно. Поставь другую цель, а если вес уходит сам, покажись врачу.</p><button type="button" className="btn second" onClick={() => go('start/goal')}>Сменить цель</button></div></section>}
      {st && (
        <section className="card col">
          <h2>{b.client.state!.program === OWN ? b.own!.name : PROGRAMS.find((x) => x.id === st.program)!.name}</h2>
          {st.changes?.length ? st.changes.map((x) => <p key={x}>{x}</p>) : <p className="mu">Ты занимаешься по ней сейчас.</p>}
          <button type="button" className="btn" onClick={() => go('', true)}>Остаться на ней</button>
        </section>
      )}
      {top && (
        <a className="train on-photo rise pick-top" href={`#/programs/${top.id}`}>
          <Photo name={dayPhoto(top.id, 0)} size="hero" />
          <h2>{top.name}</h2>
          <p>{top.tagline}</p>
          <div className="metas"><div><b>{top.n}</b> {plural(top.n, 'раз', 'раза', 'раз')} в неделю</div><div><b>{Math.max(...top.sessions.map((s) => s.minutes))}</b> минут</div><div><b>{top.weeks}</b> {plural(top.weeks, 'неделя', 'недели', 'недель')}</div></div>
          <ul className="why">{top.why.slice(0, 3).map((x) => <li key={x}>{x}</li>)}</ul>
          <span className="btn">Посмотреть и начать</span>
        </a>
      )}
      {rest.length > 0 && <h2>Тоже подходят</h2>}
      {(all ? rest : rest.slice(0, 3)).map((o, i) => (
        <Option key={o.id} on={false} photo={dayPhoto(o.id, i % o.sessions.length)} title={o.name} sub={`${o.tagline}. ${times(o.n)}, ${minutes(o.sessions)}`} onClick={() => go(`programs/${o.id}`)} />
      ))}
      {!all && rest.length > 3 && <button type="button" className="btn-text" onClick={() => setAll(true)}>Показать ещё {rest.length - 3}</button>}
      <div className="card rows">
        <a className="row-link" href="#/programs"><span>Все программы<small className="mu">{PROGRAMS.length}, и почему какая-то не подходит</small></span><Icon n="next" s={18} /></a>
        {!teen && <a className="row-link" href="#/own"><span>Своя программа<small className="mu">Впиши ту, по которой уже занимаешься</small></span><Icon n="next" s={18} /></a>}
      </div>
      {b.client.profile!.goal === 'cut' && <p className="note">Приложение не ставит цель по весу и не считает калории. Смотрим на силу и самочувствие.</p>}
      {old && <p className="note">Прежняя программа останется, если вернёшься назад и ничего не выберешь.</p>}
      <p className="note">Программы собраны по исследованиям и книгам и ждут проверки тренера.</p>
    </Screen>
  );
}

const PLACE = { gym: 'В зале', home: 'Дома', outdoor: 'На площадке' } as const;
function Catalog() {
  const { brain, profile } = useStore();
  const [place, setPlace] = useState<keyof typeof PLACE | null>(null);
  const [fit, setFit] = useState(false);
  // Анкета осталась, а тренироваться пока нельзя: подходящих программ нет.
  const known = !!brain?.client.profile && canTrain(profile);
  const minor = !!profile && isMinor(profile.age);
  const list = useMemo(() => catalog(known ? brain : null).filter((x) => !minor || teenProgram(PROGRAM[x.id])).sort((a, b) => (a.best ?? 99) - (b.best ?? 99)), [brain, known, minor]);
  const shown = list.filter((x) => (!place || x.places.includes(place)) && (!fit || !x.reason));
  return (
    <Screen>
      <TopBar onBack={() => back('sphere/Тело')} />
      <h1>Программы</h1>
      <div className="filter" role="group" aria-label="Показать">
        {known && <button type="button" aria-pressed={fit} onClick={() => setFit(!fit)}>Подходят мне</button>}
        {(Object.keys(PLACE) as (keyof typeof PLACE)[]).map((k) => <button type="button" key={k} aria-pressed={place === k} onClick={() => setPlace(place === k ? null : k)}>{PLACE[k]}</button>)}
      </div>
      <p className="mu" role="status">{shown.length} из {list.length}</p>
      <div className="card rows">
        {shown.map((x) => (
          <a className="row-link prog" key={x.id} href={`#/programs/${x.id}`}>
            <span className="deed-photo"><Photo name={dayPhoto(x.id, 0)} size="tile" /></span>
            <span>{x.name}<small className="mu">{x.tagline}</small>
              {x.now ? <small className="mark">Твоя программа</small> : known && <small className={x.reason ? 'mu' : 'mark'}>{x.reason ? `Не сейчас: ${x.reason}` : 'Подходит'}</small>}</span>
            <Icon n="next" s={18} />
          </a>
        ))}
      </div>
      {!known && profile?.access === 'program' && !(profile.age === 'u14') && <button type="button" className="btn" onClick={() => go('start/age')}>Подобрать под меня</button>}
      <p className="note">Программы собраны по исследованиям и книгам и ждут проверки тренера. Авторы книг их не составляли и не одобряли.</p>
    </Screen>
  );
}

type View = ReturnType<typeof catalogProgram>;
const range = (i: { lo: number; hi: number; time: boolean }) => `${i.lo === i.hi ? i.lo : `${i.lo}–${i.hi}`}${i.time ? ' с' : ''}`;

export function Days({ sessions }: { sessions: View['sessions'] | (Session & { minutes: number })[] }) {
  return (
    <>{sessions.map((s, i) => (
      <section className="card col" key={i}>
        <div className="between"><h2>{s.name}</h2><small className="mu">{s.minutes} мин</small></div>
        <div className="rows">{s.items.map((x) => (
          <button type="button" className="row-link" key={x.key} onClick={() => go(`card/${cardOf(x.ex)}`)}>
            <Thumb id={cardOf(x.ex)} /><span>{title(cardOf(x.ex))}<small className="mu">{setsText(x.sets, range({ ...x, time: x.mode === 'time' }))}</small></span>
          </button>
        ))}</div>
      </section>
    ))}</>
  );
}

function One({ b, id }: { b: Brain; id: string }) {
  const s = useStore();
  const [ask, setAsk] = useState(false);
  const [bad, setBad] = useState('');
  const p = useMemo(() => { try { return catalogProgram(b, id); } catch { return null; } }, [b, id]);
  if (!p || (isTeen(b.client.profile!) && !teenProgram(PROGRAM[id]))) return <Screen><TopBar onBack={() => back('programs')} /><p className="lead">Эта программа недоступна.</p></Screen>;
  const run = () => {
    try { setState(startProgram(getState(), b, id, s.plan?.time ?? '18:30', Date.now())); go('', true); } catch (e) { setAsk(false); setBad((e as Error).message); }
  };
  const going = s.plan && s.workouts.some((w) => w.runId === s.plan!.runId) && !position(s.plan, s.workouts).finished;
  return (
    <Screen>
      <TopBar onBack={() => back('programs')} />
      <header className="photo-head on-photo"><Photo name={dayPhoto(id, 0)} size="hero" /><h1>{p.name}</h1><p>{p.tagline}</p></header>
      <Draft />
      <p className="lead">{times(p.n)}, {minutes(p.sessions)}, {weeks(p.weeks)}.</p>
      {p.reason ? <section className="alert"><Icon n="warn" /><p>Сейчас не подходит: {p.reason}. Состав ниже собран под твои ответы, чтобы можно было сравнить.</p></section> : (
        <section className="fact"><h2>Почему она</h2><ul className="why">{p.why.map((x) => <li key={x}>{x}</li>)}</ul></section>
      )}
      <Days sessions={p.sessions} />
      <section className="card col"><h2>Кому и как</h2><p>{p.who}</p><p>{p.how}</p></section>
      {p.explain.length > 0 && (
        <details className="card more"><summary>Что учли из ответов<Icon n="next" s={18} /></summary>
          <dl>{explain(p.explain).map((n) => <div key={n.t}><dt>{n.t}</dt><dd>{n.d}</dd></div>)}</dl></details>
      )}
      <section className="fact"><h2>На что опираемся</h2>{p.cites.map((c) => <Cite key={c.id} id={c.id} />)}<small>{p.origin}</small></section>
      {bad && <p className="note" role="alert">{bad}</p>}
      <div className="bottom">
        {p.now ? <button type="button" className="btn second" onClick={() => go('', true)}>Это твоя программа</button>
          : !p.reason && <button type="button" className="btn" onClick={() => (s.active ? setBad('Сначала закончи начатую тренировку.') : going ? setAsk(true) : run())}>Начать программу</button>}
      </div>
      {ask && (
        <Sheet title="Сменить программу" onClose={() => setAsk(false)}>
          <h2>Сменить программу?</h2>
          <p className="mu">Начнётся новая штанга. Прежние тренировки, веса и рекорды останутся.</p>
          <button type="button" className="btn" onClick={run}>Начать «{p.name}»</button>
          <button type="button" className="btn second" onClick={() => setAsk(false)}>Остаться на прежней</button>
        </Sheet>
      )}
    </Screen>
  );
}
export function Cite({ id }: { id: string }) {
  const c = SOURCES[id];
  if (!c) return null;
  return c.url ? <a className="source" href={c.url} target="_blank" rel="noreferrer">{c.title}</a> : <p>{c.title}. {c.text}</p>;
}

