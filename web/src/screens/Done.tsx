import { fmtDay, nextTraining, num, plural } from '../domain/dates';
import { cardOf } from '../content/baza';
import { cycle, forecast, resultOf, type Forecast } from '../domain/brain';
import { recordsOf } from '../domain/peak';
import { LONG_TEXT, PLACE, RED_TEXT, WORSE_TEXT } from '../content/injury';
import { hurtDays, SEE_DOCTOR_DAYS } from '../domain/hurts';
import { isBaza, program } from '../domain/programs';
import { changes, records } from '../domain/progress';
import { position, title, variantChanges } from '../domain/session';
import { getState, useStore } from '../domain/store';
import { DANGER_NOTE } from '../content/danger';
import { Barbell } from '../ui/Barbell';
import { Thumb } from '../ui/BodyMap';
import { saveCopy, saveFile } from '../ui/files';
import { Icon } from '../ui/icons';
import { Screen } from '../ui/kit';
import { Calls } from '../ui/Phones';
import { go } from '../ui/router';
import { drawResult } from '../ui/share';
import { useIsLight } from '../ui/theme';
import { Replaced } from './Hurts';
import { PeakReport } from './Peak';
import type { State, Workout } from '../domain/types';

export function Done({ id }: { id: string }) {
  const s = useStore();
  const { workouts, plan, backupAt, look } = s;
  const light = useIsLight(look);
  const w = workouts.find((x) => x.id === id);
  if (!w || !plan) { queueMicrotask(() => go('', true)); return null; }
  if (w.peak) return <PeakDone s={s} w={w} />;
  const pos = position(plan, workouts);
  const better = changes(w, workouts);
  const best = records(w, workouts).size;
  const res = resultOf(s, w);
  const ahead = forecast(s, w);
  const baza = isBaza(plan.programId);
  const variants = res ? [] : variantChanges(w);
  const heading = pos.finished ? 'Программа пройдена' : pos.done === 1 ? 'Первый блин на штанге' : 'Ещё один блин на штанге';
  const danger = res?.notes.find((n) => n.t === DANGER_NOTE);
  const share = async () => {
    const png = await drawResult({ big: String(pos.done), title: heading, done: pos.done, total: pos.total, perWeek: plan.days.length, lines: better.map((c) => [title(c.card), c.text]) }, getState().look, light);
    if (png) await saveFile('newlife-itog.png', png, 'image/png');
  };
  const copyDue = workouts.length - backupAt >= 10;
  const next = res?.next ? new Date(`${res.next.date}T12:00`).getTime() : nextTraining(plan.days, w.endedAt);
  const sets = w.items.flatMap((i) => i.sets).filter((s) => s.done).length;
  const minutes = Math.max(1, Math.round((w.endedAt - w.startedAt) / 60_000));
  const half = pos.done / pos.total > 0.5;
  return (
    <Screen className="done">
      {danger && <section className="col" role="alert"><div className="alert"><Icon n="warn" /><p>{danger.d}</p></div><Calls list={['103', '112']} /></section>}
      <div className="done-top">
        <b className="big-num roll"><i aria-hidden="true">{pos.done - 1}</i><span>{pos.done}</span></b>
        <h1>{heading}</h1>
        <p className="mu">{pos.finished ? 'Вся штанга собрана. Дальше выберем следующую программу.' : half ? 'Больше половины программы позади.' : 'Блины не снимаются, даже если пропустишь неделю.'}</p>
      </div>
      <Barbell done={pos.done} total={pos.total} perWeek={plan.days.length} h={80} />
      <section className="card col">
        <div className="between"><h2>{better.length ? 'Что выросло' : 'Итог'}</h2>{best > 0 && <small className="record">{best === 1 ? 'Личный рекорд' : `Личных рекордов: ${best}`}</small>}</div>
        {better.map((c) => <div className="change" key={c.card}><Thumb id={c.card} /><span>{title(c.card)}</span><b>{c.text}</b></div>)}
        {variants.map((v) => (
          <div className="change" key={v.slot}><Thumb id={v.to} /><span>{v.dir === 'up' ? 'В следующий раз сложнее' : 'В следующий раз легче'}: {title(v.to)}</span></div>
        ))}
        <p className="mu">{sets} {plural(sets, 'подход', 'подхода', 'подходов')}{minutes >= 5 && ` за ${minutes} ${plural(minutes, 'минуту', 'минуты', 'минут')}`}{w.kind === 'short' ? ', короткая тренировка засчитана как полная' : ''}</p>
      </section>
      {res && (
        <section className="card col">
          <h2>{res.head}</h2>
          {res.goals?.map((g) => <p key={g.lift} className="record">Цель взята: {g.text}</p>)}
          {ahead.length ? <Ahead list={ahead} /> : res.decisions.map((d) => <div className="verdict" key={d.key}><Thumb id={cardOf(d.ex)} /><p><b>{title(cardOf(d.ex))}</b><span className="mu">{d.text}</span></p></div>)}
        </section>
      )}
      <Hurting s={s} w={w} />
      {res && res.notes.some((n) => n !== danger) && <section className="advice">{res.notes.filter((n) => n !== danger).map((n) => <div key={n.t}><h2>{n.t}</h2><p>{n.d}</p></div>)}</section>}
      {ahead.length > 0 && <Cycle s={s} />}
      {(baza || !pos.finished) && next && (
        <section className="card between"><span><Icon n="clock" s={20} /> {res?.next?.name ?? program(plan.programId).days[pos.day].name}: {fmtDay(next)}, {plan.time}</span><a className="link" href="#/settings/plan">Сменить</a></section>
      )}
      {copyDue && <section className="card between"><span>Записи живут только на этом телефоне. Сохрани копию.</span><button type="button" className="link" onClick={() => void saveCopy()}>Сохранить</button></section>}
      <div className="bottom"><button type="button" className="btn" onClick={() => go('', true)}>Готово</button><button type="button" className="btn-text" onClick={() => void share()}>Поделиться картинкой</button></div>
    </Screen>
  );
}

const GROUPS: [Forecast['dir'], string][] = [['up', 'В следующий раз сложнее'], ['new', 'Новое'], ['down', 'В следующий раз легче'], ['same', 'Повторяем']];
/** Было и станет по каждому упражнению, и почему. */
function Ahead({ list }: { list: Forecast[] }) {
  return <>{GROUPS.map(([dir, t]) => {
    const rows = list.filter((x) => x.dir === dir);
    return rows.length > 0 && (
      <div className="col ahead" key={dir}>
        <h3>{t}</h3>
        {rows.map((d) => <div className="verdict" key={d.key}><Thumb id={d.card} /><p><b>{title(d.card)}</b>{d.now && <span className="shift">{d.was !== d.now && d.was && <><s>{d.was}</s> </>}<b>{d.now}</b></span>}<span className="mu">{d.text}</span></p></div>)}
      </div>
    );
  })}</>;
}

/** Что дальше по циклу: когда станет легче, когда сложнее. */
function Cycle({ s }: { s: State }) {
  const c = cycle(s);
  if (!c) return null;
  return (
    <section className="card col">
      <h2>Как пойдёт цикл</h2>
      <ul className="plain">
        {c.light ? <li>Сейчас лёгкая неделя: половина подходов и вес на 10% меньше. Потом вернёмся к рабочим весам.</li>
          : c.until !== null && <li>Плановая лёгкая неделя примерно через {c.until} {plural(c.until, 'тренировку', 'тренировки', 'тренировок')}.</li>}
        {c.bad > 0 && <li>Тяжёлая тренировка подряд уже есть. Ещё одна такая, и неделю сделаем лёгкой.</li>}
        <li>Станет сложнее, когда выходят все повторы и остаётся запас.</li>
        <li>Станет легче, если три раза подряд не хватит повторов в упражнении или две тренировки подряд будут слишком тяжёлыми.</li>
      </ul>
    </section>
  );
}

/** О каких местах сказали сегодня и что из-за них изменили. */
function Hurting({ s, w }: { s: State; w: Workout }) {
  const list = s.hurts.filter((h) => h.workout === w.id);
  return <>{list.map((h) => (
    <section className="card col" key={h.place}>
      <h2>{h.kind === 'stop' ? 'Сначала к врачу' : h.place === 'other' ? 'Запомнили, что болит' : `Бережём ${PLACE[h.place].low}`}</h2>
      {h.kind === 'stop' ? <><p>{RED_TEXT}</p><Calls list={['103', '112']} /></> : h.worse && <p>{WORSE_TEXT}</p>}
      {!h.worse && hurtDays(h, w.endedAt) >= SEE_DOCTOR_DAYS && <p>{LONG_TEXT}</p>}
      <Replaced h={h} />
      <p className="mu">{h.kind === 'stop' ? 'До осмотра новую тренировку не начнём.' : 'Перед каждой тренировкой спросим, как оно. Пройдёт, и прежние упражнения вернутся с меньшим весом.'}</p>
      <p className="mu">{PLACE[h.place].doctor}</p>
      <a className="link" href="#/hurts">Подробнее</a>
    </section>
  ))}</>;
}

/** Тренировка из подготовки к рекорду. После дня рекорда показываем сами рекорды. */
function PeakDone({ s, w }: { s: State; w: Workout }) {
  const last = s.peak?.last?.workout === w.id;
  const list = recordsOf(s, w);
  const fresh = list.filter((x) => x.was !== null && x.kg > x.was);
  return (
    <Screen className="done">
      <div className="done-top"><h1>{last || s.peak ? 'Отчёт принят' : fresh.length ? 'Рекорд есть' : 'Подготовка пройдена'}</h1>
        <p className="mu">{s.peak ? 'Пересчитали все дни до рекорда.' : 'Теперь неделя отдыха. Потом обычная программа продолжится с новыми весами.'}</p></div>
      <Hurting s={s} w={w} />
      {last && <PeakReport now={w.endedAt} />}
      {!s.peak && <section className="card col"><h2>Итог дня</h2>{list.map((x) => <div className="change" key={x.card}><Thumb id={x.card} /><span>{title(x.card)}{x.was !== null && <small className="mu">Раньше {num(x.was)} кг</small>}</span><b>{num(x.kg)} кг</b></div>)}</section>}
      <div className="bottom"><button type="button" className="btn" onClick={() => go('', true)}>Готово</button></div>
    </Screen>
  );
}
