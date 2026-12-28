import { useEffect, useState } from 'react';
import tool from '../content/spheres/study/tool.json';
import { fmtDay, plural } from '../domain/dates';
import { daysLeft } from '../domain/spheres/ask';
import { mark, method, noon } from '../domain/spheres/engine';
import { addTopics, answer, dueNow, known, ROUND, stateOf, type TopicState } from '../domain/spheres/topics';
import type { Recall, Topic } from '../domain/spheres/types';
import { useStore } from '../domain/store';
import { isCrisis } from '../content/danger';
import { Help } from '../ui/Help';
import { Icon, type IconName } from '../ui/icons';
import { Screen, Sheet, TopBar } from '../ui/kit';
import { useToday } from '../ui/now';
import { back, go } from '../ui/router';
import { update, useSpheres } from '../ui/useSpheres';
import { Clock } from './Method';

const STATE: Record<TopicState, { t: string; i: IconName }> = { know: { t: 'помню', i: 'check' }, due: { t: 'пора повторить', i: 'clock' }, lost: { t: 'забыто', i: 'ret' }, new: { t: 'ещё не спрашивали', i: 'plus' } };
const ORDER: TopicState[] = ['lost', 'due', 'new', 'know'];
const REPLY: [Recall, string][] = [['no', 'Нет'], ['part', 'Частично'], ['yes', 'Вспомнил']];
const MANY = 24;
const pick = <T,>(x: T[]) => x[Math.floor(Math.random() * x.length)];

/** «Экзамен сегодня»: свои темы, ответ без подсказки, карта того, что помнишь. */
export function Exam({ page }: { page?: string }) {
  const s = useStore();
  const x = useSpheres(useToday());
  if (!s.spheres) { queueMicrotask(() => go('', true)); return null; }
  if (!x) return <Screen><TopBar /><h1>Экзамен сегодня</h1></Screen>;
  const p = { sp: x.sp, day: x.day };
  if (page === 'add' || !x.sp.topics.length) return <Add {...p} />;
  if (page === 'go') return <Round {...p} ctx={x.ctx} />;
  return <TopicMap {...p} />;
}
type P = Pick<NonNullable<ReturnType<typeof useSpheres>>, 'sp' | 'day'>;

function Add({ sp, day }: P) {
  const [text, setText] = useState('');
  const next = addTopics(sp.topics, text, day);
  const n = next.length - sp.topics.length;
  return (
    <Screen className="onb">
      <TopBar onBack={() => back(sp.topics.length ? 'exam' : 'path/study')} />
      <div className="head"><h1>{sp.topics.length ? 'Добавить темы' : 'Экзамен сегодня'}</h1><p>Впиши темы, билеты или слова, каждую с новой строки. Приложение будет спрашивать их без подсказки, забытое чаще.</p></div>
      <label className="field topics-in">Твои темы<textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Законы Ньютона\nРабота и мощность\nЗаконы сохранения'} /></label>
      {isCrisis(text) && <Help text={text} link />}
      <div className="bottom"><button type="button" className="btn" disabled={!n} onClick={() => { update((q) => ({ ...q, topics: addTopics(q.topics, text, day) })); if (sp.topics.length) back('exam'); else go('exam', true); }}>{n ? `Добавить ${n} ${plural(n, 'тему', 'темы', 'тем')}` : 'Добавить'}</button></div>
    </Screen>
  );
}

function TopicMap({ sp, day }: P) {
  const [open, setOpen] = useState<Topic | null>(null);
  const [all, setAll] = useState(false);
  const list = sp.topics;
  const due = dueNow(list, day);
  const now = Math.min(due.length, ROUND);
  const left = daysLeft(sp.deep, day);
  const by = ORDER.map((k) => ({ k, list: list.filter((t) => stateOf(t, day) === k) })).filter((g) => g.list.length);
  const sorted = by.flatMap((g) => g.list);
  const next = list.reduce((a, t) => (t.due < a ? t.due : a), '9999-12-31');
  return (
    <Screen className="with-bottom">
      <TopBar onBack={() => back('path/study')} right={<a className="link" href="#/exam/add">Добавить темы</a>} />
      <h1>Экзамен сегодня</h1>
      <section className="card col">
        <p className="know-n"><b>{known(list, day)}</b><span>из {list.length} {plural(list.length, 'темы', 'тем', 'тем')} помнишь без подсказки{left !== null && left >= 0 && <small className="mu">{left ? `До экзамена ${left} ${plural(left, 'день', 'дня', 'дней')}` : 'Экзамен сегодня'}</small>}</span></p>
        <div className="know-bar" aria-hidden="true">{[...by].reverse().map((g) => <i key={g.k} className={g.k} style={{ flexGrow: g.list.length }} />)}</div>
        <small className="mu">Это память на сегодня, а не прогноз оценки.</small>
      </section>
      <ul className="topic-map" aria-label="Карта тем">{(all ? sorted : sorted.slice(0, MANY)).map((t) => { const k = stateOf(t, day); return <li key={t.id}><button type="button" className={k} onClick={() => setOpen(t)}><span>{t.t}</span><small><Icon n={STATE[k].i} s={14} w={2.4} />{STATE[k].t}</small></button></li>; })}</ul>
      {!all && sorted.length > MANY && <button type="button" className="btn second" onClick={() => setAll(true)}>Показать все {list.length}</button>}
      <div className="bottom">{now ? <button type="button" className="btn" onClick={() => go('exam/go')}>Начать, {now} {plural(now, 'тема', 'темы', 'тем')}</button> : <><p className="mu">На сегодня всё. Следующее повторение: {fmtDay(noon(next))}.</p><button type="button" className="btn second" onClick={() => go('exam/go')}>Спросить ещё раз</button></>}</div>
      {open && (
        <Sheet title={open.t} onClose={() => setOpen(null)}>
          <h2>{open.t}</h2>
          <p>{STATE[stateOf(open, day)].t[0].toUpperCase() + STATE[stateOf(open, day)].t.slice(1)}. {open.due > day ? `Спросим снова: ${fmtDay(noon(open.due))}.` : 'Спросим сегодня.'}</p>
          {open.seen.length > 0 && <div className="rows">{open.seen.slice(-5).reverse().map((v, i) => <p className="row" key={i}><span>{fmtDay(noon(v.day))}</span><b>{REPLY.find(([r]) => r === v.r)![1]}</b></p>)}</div>}
          <button type="button" className="btn second" onClick={() => { update((q) => ({ ...q, topics: q.topics.filter((t) => t.id !== open.id) })); setOpen(null); }}>Убрать тему</button>
          <button type="button" className="btn-text" onClick={() => setOpen(null)}>Закрыть</button>
        </Sheet>
      )}
    </Screen>
  );
}

function Round({ sp, day, ctx }: P & { ctx: NonNullable<ReturnType<typeof useSpheres>>['ctx'] }) {
  // Порядок внутри подхода случайный: на экзамене темы тоже идут не по списку.
  const [queue, setQueue] = useState(() => { const d = dueNow(sp.topics, day); return (d.length ? d : sp.topics).slice(0, ROUND).map((t) => ({ t, x: Math.random() })).sort((a, b) => a.x - b.x).map((q) => q.t.id); });
  const [total] = useState(queue.length);
  const [first, setFirst] = useState<{ id: number; r: Recall }[]>([]);
  const [asked, setAsked] = useState(0);
  const [task, setTask] = useState('');
  const topic = sp.topics.find((t) => t.id === queue[0]);
  useEffect(() => { if (topic) setTask(pick(tool.items.filter((q) => q.level === Math.min(2, topic.box))).t); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [topic?.id, asked]);
  const reply = (r: Recall) => {
    if (!topic) return;
    const again = first.some((q) => q.id === topic.id);
    const rest = queue.slice(1);
    // Забытое спрашиваем ещё раз в конце, один раз за подход.
    const q = r === 'no' && !again ? [...rest, topic.id] : rest;
    if (!again) setFirst([...first, { id: topic.id, r }]);
    update((y) => {
      const out = { ...y, topics: y.topics.map((t) => (t.id === topic.id ? answer(t, r, day, typeof y.deep.study?.date === 'string' ? y.deep.study.date : undefined) : t)) };
      if (q.length) return out;
      // Подход закончен: дело с этим тренажёром на сегодня сделано.
      return (y.today?.items ?? []).filter((i) => method(ctx.packs, i)?.tool === 'exam').reduce((z, i) => mark(z, i.id, day, 'done'), out);
    });
    setQueue(q);
    setAsked(asked + 1);
    window.scrollTo(0, 0);
  };
  if (!topic) {
    const yes = first.filter((q) => q.r === 'yes').length;
    const weak = sp.topics.filter((t) => first.some((q) => q.id === t.id && q.r !== 'yes'));
    return (
      <Screen className="onb">
        <div className="head"><h1>{yes === first.length ? 'Всё без подсказки' : `Сразу вышло ${yes} из ${first.length}`}</h1><p>{weak.length ? 'Эти темы вернутся раньше остальных. Завтра спросим их снова.' : 'Следующее повторение поставили позже: перерыв и есть проверка памяти.'}</p></div>
        {weak.length > 0 && <section className="card rows">{weak.map((t) => <p className="row" key={t.id}><span>{t.t}</span><b className="mu">{first.find((q) => q.id === t.id)!.r === 'part' ? 'частично' : 'нет'}</b></p>)}</section>}
        <div className="bottom"><button type="button" className="btn" onClick={() => back('exam')}>К карте тем</button></div>
      </Screen>
    );
  }
  return (
    <Screen className="onb exam">
      <TopBar onBack={() => back('exam')} right={<small className="mu">{Math.min(first.length + 1, total)} из {total}</small>}><small>Без конспекта, вслух или в голове</small></TopBar>
      <h1 key={`t${asked}`} className="rise">{topic.t}</h1>
      <p className="method-do">{task}</p>
      <Clock key={`c${asked}`} min={2} />
      <ul className="ok-list">{tool.check.map((c) => <li key={c}><Icon n="check" s={18} />{c}</li>)}</ul>
      <div className="bottom"><p className="mu">Ответь, потом сверься с конспектом. Вышло?</p><div className="reply">{REPLY.map(([r, t]) => <button type="button" key={r} className={`btn${r === 'yes' ? '' : ' second'}`} onClick={() => reply(r)}>{t}</button>)}</div></div>
    </Screen>
  );
}
