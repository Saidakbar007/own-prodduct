import { fmtDay, nextTraining, plural } from '../domain/dates';
import { cardOf } from '../content/baza';
import { resultOf } from '../domain/brain';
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

export function Done({ id }: { id: string }) {
  const s = useStore();
  const { workouts, plan, backupAt, look } = s;
  const light = useIsLight(look);
  const w = workouts.find((x) => x.id === id);
  if (!w || !plan) { queueMicrotask(() => go('', true)); return null; }
  const pos = position(plan, workouts);
  const better = changes(w, workouts);
  const best = records(w, workouts).size;
  const res = resultOf(s, w);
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
        <p className="mu">{sets} {plural(sets, 'подход', 'подхода', 'подходов')} за {minutes} {plural(minutes, 'минуту', 'минуты', 'минут')}{w.kind === 'short' ? ', короткая тренировка засчитана как полная' : ''}</p>
      </section>
      {res && (
        <section className="card col">
          <h2>{res.head}</h2>
          {res.goals?.map((g) => <p key={g.lift} className="record">Цель взята: {g.text}</p>)}
          {res.decisions.map((d) => <div className="verdict" key={d.key}><Thumb id={cardOf(d.ex)} /><p><b>{title(cardOf(d.ex))}</b><span className="mu">{d.text}</span></p></div>)}
        </section>
      )}
      {res && res.notes.some((n) => n !== danger) && <section className="advice">{res.notes.filter((n) => n !== danger).map((n) => <div key={n.t}><h2>{n.t}</h2><p>{n.d}</p></div>)}</section>}
      {(baza || !pos.finished) && next && (
        <section className="card between"><span><Icon n="clock" s={20} /> {res?.next?.name ?? program(plan.programId).days[pos.day].name}: {fmtDay(next)}, {plan.time}</span><a className="link" href="#/settings/plan">Сменить</a></section>
      )}
      {copyDue && <section className="card between"><span>Записи живут только на этом телефоне. Сохрани копию.</span><button type="button" className="link" onClick={() => void saveCopy()}>Сохранить</button></section>}
      <div className="bottom"><button type="button" className="btn" onClick={() => go('', true)}>Готово</button><button type="button" className="btn-text" onClick={() => void share()}>Поделиться картинкой</button></div>
    </Screen>
  );
}
