import { questions, type Ready } from '@baza/brain';
import { useState } from 'react';
import { check, postpone, preQuestions, startWorkout, type Answers } from '../domain/brain';
import { getState, setState, useStore } from '../domain/store';
import { Calls } from '../ui/Phones';
import { Icon } from '../ui/icons';
import { Screen, TopBar } from '../ui/kit';
import { back, go } from '../ui/router';
import { Question } from './Quiz';

/** Проверка перед тренировкой: сон, еда, силы, боль. По ней сегодня полный план, облегчённый или перенос. */
export function Check() {
  const { brain, active, plan } = useStore();
  const [a, setA] = useState<Answers>({});
  const [ready, setReady] = useState<Ready | null>(null);
  const [bad, setBad] = useState('');
  if (active || !plan || !brain?.client.state) { queueMicrotask(() => go(active ? 'workout' : '', true)); return null; }
  const fields = preQuestions(a);
  const left = fields.filter((f) => !questions.answered([f], a)).length;
  const alarm = a.alarm === 'heart' || a.alarm === 'ill' || Number(a.pain) >= 7;
  // При тревожном ответе остальное спрашивать незачем: решение уже ясно.
  const full = (): Answers => (alarm ? { sleep_h: 7, meals: 2, last_meal_h: 2, energy: 3, sore: ['none'], activity: 'none', stress: 2, pain: 0, ...a, alarm: a.alarm ?? 'none' } : a);
  const act = (f: () => void) => { try { f(); } catch (e) { setBad((e as Error).message); } };
  const begin = () => act(() => { setState(startWorkout(getState(), full(), Date.now())); go('workout', true); });
  const later = (n: 1 | 2 | 3 | 7) => act(() => { setState(postpone(getState(), n, Date.now())); go('', true); });
  if (ready) {
    const stop = ready.mode === 'stop';
    const wait = ready.mode === 'postpone';
    return (
      <Screen>
        <TopBar onBack={() => setReady(null)} />
        <div className="head"><h1>{stop ? 'Сегодня не тренируйся' : wait ? 'Лучше перенести' : ready.mode === 'easy' ? 'Сегодня полегче' : 'Можно тренироваться'}</h1></div>
        {!alarm && <section className="card col"><div className="between"><h2>Готовность</h2><b className="ready-n">{ready.score}<small className="mu"> из 100</small></b></div>
          <div className="meter" role="img" aria-label={`Готовность ${ready.score} из 100`}><i style={{ width: `${ready.score}%` }} /></div>
          {ready.reasons.length > 0 && <p className="mu">Повлияло: {ready.reasons.join(', ')}.</p>}</section>}
        {alarm ? <section className="alert"><Icon n="warn" /><p>{ready.text}</p></section> : <p className="lead">{ready.text}</p>}
        {stop && <Calls list={['103', '112']} />}
        {bad && <p className="note" role="alert">{bad}</p>}
        <div className="bottom">
          {!stop && !wait && <button type="button" className="btn" onClick={begin}>К тренировке</button>}
          {wait && <button type="button" className="btn" onClick={() => later((ready.days ?? 1) as 1 | 2 | 3)}>{ready.days === 3 ? 'Перенести на 3 дня' : ready.days === 2 ? 'Перенести на 2 дня' : 'Перенести на завтра'}</button>}
          {wait && !alarm && <button type="button" className="btn second" onClick={begin}>Всё равно пойду, но легче</button>}
          {stop && <button type="button" className="btn second" onClick={() => go('', true)}>На главную</button>}
          {!stop && !wait && <button type="button" className="btn-text" onClick={() => later(1)}>Перенести на завтра</button>}
        </div>
      </Screen>
    );
  }
  return (
    <Screen>
      <TopBar onBack={() => back('')} />
      <div className="head"><h1>Как ты сегодня?</h1><p>Меньше минуты. От ответов зависит нагрузка на сегодня. Ответы о боли и болезни после тренировки не храним.</p></div>
      {(alarm ? fields.filter((f) => f.id === 'alarm' || f.id === 'pain') : fields).map((f) => <Question key={f.id} f={f} a={a} set={(p) => setA({ ...a, ...p })} />)}
      {bad && <p className="note" role="alert">{bad}</p>}
      <div className="bottom"><button type="button" className="btn" disabled={!alarm && left > 0} onClick={() => act(() => setReady(check(brain, full())))}>{!alarm && left > 0 ? `Осталось вопросов: ${left}` : 'Дальше'}</button></div>
    </Screen>
  );
}
