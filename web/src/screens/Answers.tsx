import { questions } from '@baza/brain';
import { useMemo, useState } from 'react';
import { answersOf, isCareful, type Answers as Raw } from '../domain/brain';
import { num, WEEKDAYS } from '../domain/dates';
import { goalText } from '../domain/goals';
import { isMinor } from '../domain/levels';
import { program } from '../domain/programs';
import { dropVoice } from '../domain/voice';
import { getState, restart, useStore, wipe } from '../domain/store';
import { saveCopy } from '../ui/files';
import { Icon } from '../ui/icons';
import { Screen, Sheet, TopBar } from '../ui/kit';
import { back, go } from '../ui/router';
import { commit, HealthStep, PlaceStep, quiz, QuizStep, SpheresStep, type Draft } from './Onboarding';

type Q = ReturnType<typeof quiz>[number];

function draft(): Draft | null {
  const s = getState();
  const p = s.brain?.client.profile;
  if (!p || !s.profile || s.profile.access !== 'program') return null;
  return { age: s.profile.age, noProgram: false, consent: true, gymAdult: false, a: answersOf(p), health: isCareful(p) ? 'careful' : 'ok', days: [], time: s.plan?.time ?? '18:30' };
}

/** Ответ человека словами. */
function said(q: Q, a: Raw, time: string): string {
  const one = (f: Q['fields'][number]): string => {
    const v = a[f.id];
    if (f.id === 'known') return Object.entries((v ?? {}) as Record<string, { w: number; r: number }>).map(([k, x]) => `${f.lifts?.find((l) => l.id === k)?.name ?? k} ${num(x.w)} × ${x.r}`).join(', ') || 'не указаны';
    if (f.id === 'targets') return Object.entries((v ?? {}) as Parameters<typeof goalText>[1]).map(([k, t]) => goalText(k, t)).join(', ') || 'нет';
    if (f.id === 'days') return (v as number[]).map((d) => WEEKDAYS[d]).join(', ');
    if (v === null || v === undefined) return '';
    const label = (x: unknown) => f.options?.find((o) => o.value === x)?.label ?? String(x);
    if (Array.isArray(v)) return v.length > 4 ? `${v.slice(0, 3).map(label).join(', ')} и ещё ${v.length - 3}` : v.map(label).join(', ');
    return f.type === 'number' ? `${num(v as number)} ${f.unit ?? ''}`.trim() : label(v);
  };
  const list = q.fields.map((f) => { const t = one(f); return t && q.fields.length > 1 && !['known', 'targets', 'days'].includes(f.id) ? `${f.label.replace('?', '')}: ${t.toLowerCase()}` : t; }).filter(Boolean);
  if (q.screen === 'schedule') list.push(`начало в ${time}`);
  return list.join('; ') || 'не указано';
}
/** После этих ответов прежний ответ на следующий вопрос мог устареть. */
const FOLLOW: Record<string, string> = { place: 'equipment', sport_days: 'sport_kind' };

export function Answers({ screen }: { screen?: string }) {
  const { active } = useStore();
  if (screen === 'restart') return <Restart />;
  if (active) return (
    <Screen><TopBar onBack={() => back('settings')} /><div className="head"><h1>Сначала закончи тренировку</h1><p>Она записывается по нынешним ответам. Потом поменяем любой.</p></div>
      <div className="bottom"><button type="button" className="btn" onClick={() => go('workout')}>К тренировке</button></div></Screen>
  );
  if (!draft()) { queueMicrotask(() => go('start/age', true)); return null; }
  return screen ? <Edit key={screen} screen={screen} /> : <List />;
}

function List() {
  const s = useStore();
  const d = draft()!;
  const list = quiz(d);
  const minor = isMinor(s.profile!.age);
  const [ask, setAsk] = useState(false);
  const Row = ({ to, t, v }: { to: string; t: string; v: string }) => <a className="row-link" href={`#/answers/${to}`}><span>{t}<small className="mu">{v}</small></span><Icon n="next" s={18} /></a>;
  return (
    <Screen>
      <TopBar onBack={() => back('settings')} />
      <div className="head"><h1>Мои ответы</h1><p>Нажми на ответ, чтобы поменять. План перестроится сразу, тренировки и набранные веса останутся.</p></div>
      <div className="card rows">
        {list.map((q) => (q.screen === 'health_flags'
          ? <Row key={q.screen} to={q.screen} t="Здоровье" v={d.health === 'ok' ? 'Обычный план' : 'Щадящий план, врач разрешил'} />
          : <Row key={q.screen} to={q.screen} t={q.title} v={said(q, d.a, d.time)} />))}
        <Row to="spheres" t="Что прокачиваем кроме тела" v={s.focus.join(', ') || 'Пока только тело'} />
      </div>
      <section className="card col">
        <h2>Поменялось многое?</h2>
        <button type="button" className="btn second" onClick={() => setAsk(true)}>Пройти анкету заново</button>
        <p className="note">Заполнял на пробу? Можно убрать всё лишнее и начать с пустой анкеты.</p>
        <a className="btn second" href="#/answers/restart">Начать начисто</a>
      </section>
      {ask && (
        <Sheet title="Пройти анкету заново" onClose={() => setAsk(false)}>
          <h2>Что будет с моими данными?</h2>
          <ul className="plain">
            <li>Прежние ответы подставим, поменяй нужные.</li>
            <li>История тренировок, рекорды и веса останутся.</li>
            <li>{s.plan ? `Программа «${program(s.plan.programId).title}» подстроится под новые ответы. В конце предложим и другие, менять её не обязательно.` : 'В конце подберём программу.'}</li>
            <li>Пока не дойдёшь до конца, ничего не изменится.</li>
            {minor && <li>Снова понадобится согласие взрослого.</li>}
          </ul>
          <button type="button" className="btn" onClick={() => go('start/age')}>Начать</button>
          <button type="button" className="btn-text" onClick={() => setAsk(false)}>Отмена</button>
        </Sheet>
      )}
    </Screen>
  );
}

/** Правка одного вопроса. Если от него зависят другие, спросим и их. */
function Edit({ screen }: { screen: string }) {
  const [d, setD] = useState<Draft>(() => draft()!);
  const [at, setAt] = useState(screen);
  const [passed, setPassed] = useState<string[]>([]);
  const [bad, setBad] = useState('');
  const [done, setDone] = useState<string[] | null>(null);
  const minor = isMinor(d.age!);
  const screens = useMemo(() => quiz(d), [d]);
  const q = screens.find((x) => x.screen === at);
  const save = (nd: Draft) => {
    const seen = [...passed, at];
    const list = quiz(nd);
    const changed = JSON.stringify(nd.a[at]) !== JSON.stringify(draft()!.a[at]);
    const next = list.find((x) => !seen.includes(x.screen) && x.screen !== 'health_flags' && ((changed && x.screen === FOLLOW[at]) || x.fields.some((f) => !f.optional && !questions.answered([f], nd.a))));
    setD(nd);
    if (next) { setPassed(seen); setAt(next.screen); scrollTo(0, 0); return; }
    const r = commit(nd);
    if (r.problem) { setBad(r.problem); return; }
    const s = getState();
    if (s.profile?.access !== 'program') { go('', true); return; }
    setDone(s.plan ? r.changes : ['Прежняя программа с новыми ответами не подходит. Записи и веса остались, выбери другую.']);
  };
  const close = () => (getState().plan ? back('answers') : go('programs/pick', true));
  const props = { d, set: (p: Partial<Draft>) => setD({ ...d, ...p }), next: () => save(d), goAfter: (p: Partial<Draft>) => save({ ...d, ...p }) };
  if (at === 'spheres') return <Screen className="onb"><TopBar onBack={() => back('answers')} /><SpheresStep minor={minor} next={() => back('answers')} /></Screen>;
  if (!q) { queueMicrotask(() => go('answers', true)); return null; }
  return (
    <Screen className="onb">
      <TopBar onBack={() => (passed.length ? (setAt(passed.at(-1)!), setPassed(passed.slice(0, -1))) : back('answers'))} />
      {at === 'health_flags' ? <HealthStep {...props} /> : at === 'place' ? <PlaceStep {...props} minor={minor} />
        : <QuizStep key={at} q={q} d={d} set={props.set} setA={(p) => props.set({ a: { ...d.a, ...p } })} answer={(p) => save({ ...d, a: { ...d.a, ...p } })} next={props.next} />}
      {at === 'age' && <p className="note">Перешёл в другую возрастную группу? <a className="link" href="#/start/age">Пройди анкету заново</a>: нагрузка там другая.</p>}
      {bad && <p className="note" role="alert">{bad}</p>}
      {done && (
        <Sheet title="Сохранено" onClose={close}>
          <h2>{getState().plan ? 'Ответ сохранён' : 'Нужна другая программа'}</h2>
          {done.length ? done.map((x) => <p key={x}>{x}</p>) : <p className="mu">Упражнения и подходы в плане остались прежними.</p>}
          {getState().plan && <p className="note">Тренировки и набранные веса на месте.</p>}
          <button type="button" className="btn" onClick={close}>{getState().plan ? 'Готово' : 'Выбрать программу'}</button>
        </Sheet>
      )}
    </Screen>
  );
}

/** Чистый лист: с историей или совсем без неё. */
function Restart() {
  const { workouts, active } = useStore();
  const [ask, setAsk] = useState<'keep' | 'all' | null>(null);
  const [msg, setMsg] = useState('');
  return (
    <Screen>
      <TopBar onBack={() => back('settings')} />
      <div className="head"><h1>Начать начисто</h1><p>Подойдёт, если первый раз заполнял на пробу. Сначала сохрани копию: из неё всё можно вернуть.</p></div>
      <button type="button" className="btn second" onClick={() => void saveCopy().then((ok) => setMsg(ok ? 'Копия сохранена.' : 'Копию не сохранили.'))}>Сохранить копию</button>
      <p className="note" role="status">{msg}</p>
      <section className="card col">
        <h2>Пустая анкета, история остаётся</h2>
        <p className="mu">Уйдут ответы, программа, цели и больные места. Останутся тренировки, рекорды, вес тела и пометки. Веса для новой программы возьмём из истории.</p>
        <button type="button" className="btn" disabled={!!active} onClick={() => setAsk('keep')}>Очистить ответы</button>
      </section>
      <section className="card col">
        <h2>Стереть совсем всё</h2>
        <p className="mu">Как в первый день. Уйдут и тренировки{workouts.length ? `: сейчас их ${workouts.length}` : ''}. Подойдёт, если и подходы записывал на пробу.</p>
        <button type="button" className="btn-text danger" onClick={() => setAsk('all')}>Стереть всё</button>
      </section>
      {active && <p className="note">Идёт тренировка. Закончи её, чтобы очистить только ответы.</p>}
      {ask && (
        <Sheet title="Подтверждение" onClose={() => setAsk(null)}>
          <h2>{ask === 'all' ? 'Стереть всё, вместе с тренировками?' : 'Очистить ответы и программу?'}</h2>
          <p className="mu">{ask === 'all' ? 'Вернуть можно только из копии.' : 'Тренировки останутся. Сразу откроется пустая анкета.'}</p>
          <button type="button" className="btn" onClick={() => { if (ask === 'all') wipe(); else restart(); void dropVoice(); go(ask === 'all' ? '' : 'start/age', true); }}>{ask === 'all' ? 'Стереть' : 'Очистить'}</button>
          <button type="button" className="btn second" onClick={() => setAsk(null)}>Отмена</button>
        </Sheet>
      )}
    </Screen>
  );
}
