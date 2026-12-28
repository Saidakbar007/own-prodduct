import { questions, type Ready } from '@baza/brain';
import { useState } from 'react';
import { LONG_TEXT, PLACE, RED_TEXT, WORSE_TEXT } from '../content/injury';
import { check, postpone, preQuestions, startWorkout, type Answers } from '../domain/brain';
import { answerHurt, doctorAllowed, hurtDays, needsDoctor, SEE_DOCTOR_DAYS, waitsDoctor, type HurtAnswer } from '../domain/hurts';
import { dayKey } from '../domain/practices';
import { startPeak } from '../domain/peak';
import { getState, setState, useStore } from '../domain/store';
import { Calls } from '../ui/Phones';
import { Icon } from '../ui/icons';
import { Screen, TopBar } from '../ui/kit';
import { back, go } from '../ui/router';
import { Question } from './Quiz';

/** Проверка перед тренировкой: сон, еда, силы, боль. По ней сегодня полный план, облегчённый или перенос. */
export function Check() {
  const { brain, active, plan, hurts, peak, spheres } = useStore();
  const [sore, setSore] = useState<Record<string, HurtAnswer>>({});
  const [a, setA] = useState<Answers>(() => {
    // Сон, силы и время уже сказали утром «Совету»: второй раз не спрашиваем.
    const t = spheres?.today?.day === dayKey(Date.now()) ? spheres.today : null, m = t?.council;
    // «День пошёл не так»: время на тренировку уже посчитано по остатку дня.
    const time = [30, 45, 60].includes(t?.train ?? 0) ? t!.train! : null;
    if (time) return m ? { sleep_h: m.sleep, energy: m.energy, time } : { time };
    return m ? { sleep_h: m.sleep, energy: m.energy, time: [30, 45, 60].includes(m.trainMin ?? 0) && m.minutes <= 60 ? m.trainMin : null } : {};
  });
  const [known] = useState(() => 'sleep_h' in a);
  const [ready, setReady] = useState<Ready | null>(null);
  const [bad, setBad] = useState('');
  if (active || !plan || !brain?.client.state) { queueMicrotask(() => go(active ? 'workout' : '', true)); return null; }
  const stopped = waitsDoctor(getState());
  const fields = preQuestions(a).filter((f) => !known || !['sleep_h', 'energy', 'time'].includes(f.id));
  const left = fields.filter((f) => !questions.answered([f], a)).length + hurts.filter((h) => !sore[h.place]).length;
  const alarm = a.alarm === 'heart' || a.alarm === 'ill' || Number(a.pain) >= 7;
  // При тревожном ответе остальное спрашивать незачем: решение уже ясно.
  const full = (): Answers => (alarm ? { sleep_h: 7, meals: 2, last_meal_h: 2, energy: 3, sore: ['none'], activity: 'none', stress: 2, pain: 0, ...a, alarm: a.alarm ?? 'none' } : a);
  const act = (f: () => void) => { try { f(); } catch (e) { setBad((e as Error).message); } };
  /** Ответы о больных местах учитываем сразу: прошло, и упражнения уже сегодня вернутся, только легче. */
  const tell = () => { for (const h of hurts) if (sore[h.place]) setState((s) => answerHurt(s, h.place, sore[h.place], Date.now())); };
  const begin = () => act(() => { tell(); const s = getState(); setState((s.peak ? startPeak : startWorkout)(s, full(), Date.now())); go('workout', true); });
  // У подготовки к рекорду дни стоят по календарю: пропущенный день просто уходит из плана.
  const later = (n: 1 | 2 | 3 | 7) => act(() => { tell(); if (!peak) setState(postpone(getState(), n, Date.now())); go('', true); });
  if (stopped) return (
    <Screen>
      <TopBar onBack={() => back('')} />
      <div className="head"><h1>Сначала к врачу</h1><p>{PLACE[stopped.place].name}: в прошлый раз были признаки серьёзной травмы. До осмотра тренировку не начинаем.</p></div>
      <section className="alert"><Icon n="warn" /><p>{RED_TEXT}</p></section>
      <Calls list={['103', '112']} />
      <div className="bottom">
        <button type="button" className="btn" onClick={() => go('', true)}>На главную</button>
        <button type="button" className="btn second" onClick={() => setState((s) => doctorAllowed(s, stopped.place, Date.now()))}>Врач осмотрел и разрешил тренировки</button>
      </div>
    </Screen>
  );
  const told = hurts.filter((h) => sore[h.place]).map((h) => ({ h, v: sore[h.place] }));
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
        {!alarm && told.map(({ h, v }) => (
          <section className="card col" key={h.place}><h2>{PLACE[h.place].name}</h2>
            {v === 'gone' ? <p>Возвращаем прежние упражнения с меньшим весом. Почувствуешь боль снова: сразу останови упражнение.</p>
              : <p>{v === 'worse' ? WORSE_TEXT : hurtDays(h, Date.now()) >= SEE_DOCTOR_DAYS ? LONG_TEXT : 'Бережём дальше: сегодня без упражнений, которые нагружают это место.'}</p>}
            {v !== 'gone' && (v === 'worse' || needsDoctor(h, Date.now())) && <p className="mu">{PLACE[h.place].doctor}</p>}</section>
        ))}
        {stop && <Calls list={['103', '112']} />}
        {bad && <p className="note" role="alert">{bad}</p>}
        <div className="bottom">
          {!stop && !wait && <button type="button" className="btn" onClick={begin}>К тренировке</button>}
          {wait && <button type="button" className="btn" onClick={() => later((ready.days ?? 1) as 1 | 2 | 3)}>{peak ? 'Сегодня отдыхаю' : ready.days === 3 ? 'Перенести на 3 дня' : ready.days === 2 ? 'Перенести на 2 дня' : 'Перенести на завтра'}</button>}
          {wait && !alarm && <button type="button" className="btn second" onClick={begin}>Всё равно пойду, но легче</button>}
          {stop && <button type="button" className="btn second" onClick={() => go('', true)}>На главную</button>}
          {!stop && !wait && !peak && <button type="button" className="btn-text" onClick={() => later(1)}>Перенести на завтра</button>}
        </div>
      </Screen>
    );
  }
  return (
    <Screen>
      <TopBar onBack={() => back('')} />
      <div className="head"><h1>Как ты сегодня?</h1><p>Меньше минуты. От ответов зависит нагрузка на сегодня. Ответы о самочувствии после тренировки не храним, помним только места, которые бережём.{known && ' Сон, силы и время взяли из утренних ответов.'}</p></div>
      {!alarm && hurts.map((h) => (
        <fieldset className="chips" key={h.place}>
          <legend>{PLACE[h.place].name}: как сейчас?</legend>
          <div>{([['gone', 'Прошло'], ['better', 'Лучше'], ['same', 'Так же'], ['worse', 'Хуже']] as const).map(([v, t]) => <button type="button" key={v} aria-pressed={sore[h.place] === v} onClick={() => setSore({ ...sore, [h.place]: v })}>{t}</button>)}</div>
        </fieldset>
      ))}
      {(alarm ? fields.filter((f) => f.id === 'alarm' || f.id === 'pain') : fields).map((f) => <Question key={f.id} f={f} a={a} set={(p) => setA({ ...a, ...p })} />)}
      {bad && <p className="note" role="alert">{bad}</p>}
      <div className="bottom"><button type="button" className="btn" disabled={!alarm && left > 0} onClick={() => act(() => setReady(check(brain, full())))}>{!alarm && left > 0 ? `Осталось вопросов: ${left}` : 'Дальше'}</button></div>
    </Screen>
  );
}
