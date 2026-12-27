import { useState } from 'react';
import { fmtDay, num } from '../domain/dates';
import { bodyWeight } from '../domain/brain';
import { dayKey } from '../domain/practices';
import { setState, useStore } from '../domain/store';
import { NumberField } from './kit';
import { Spark } from './Spark';

/** Вес тела, только для взрослых и только по желанию. Оценок «хорошо» и «плохо» не даём. */
export function BodyWeight() {
  const { body } = useStore();
  const [open, setOpen] = useState(false);
  const last = body.at(-1);
  const save = (kg: number) => {
    if (kg < 30 || kg > 300) return;
    const day = dayKey(Date.now());
    setState((s) => ({ body: [...s.body.filter((x) => x.day !== day), { day, kg }], brain: s.brain && bodyWeight(s.brain, kg, !!s.active, Date.now()) }));
    setOpen(false);
  };
  return (
    <section className="card col">
      <div className="between">
        <div><h2>Вес тела</h2><small className="mu">{last ? `Записан ${fmtDay(new Date(`${last.day}T12:00`).getTime())}` : 'По желанию. Лучше утром, раз в неделю'}</small></div>
        {body.length > 1 && <Spark v={body.slice(-12).map((x) => x.kg)} />}
        {last && <span className="trend-n"><b>{num(last.kg)}</b> <small className="mu">кг</small></span>}
      </div>
      {open
        ? <label className="field">Сейчас, кг<NumberField label="Вес тела, кг" value={last?.kg ?? null} onChange={save} placeholder="впиши" /></label>
        : <button type="button" className="btn second" onClick={() => setOpen(true)}>Записать вес</button>}
      {last && <button type="button" className="btn-text" onClick={() => setState({ body: body.slice(0, -1) })}>Удалить последнюю запись</button>}
    </section>
  );
}
