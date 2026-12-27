import { useEffect, useMemo, useState } from 'react';
import { PLACE } from '../content/injury';
import { easyRir, type Feel } from '../domain/brain';
import { num, plural } from '../domain/dates';
import { placesIn } from '../domain/hurts';
import { oddSet, title } from '../domain/session';
import { useStore } from '../domain/store';
import { applyStory, asPlanned, needsKg, noAnswer, parseStory, writeSets, type Story } from '../domain/told';
import type { HurtPlace, ItemLog, State } from '../domain/types';
import { Thumb } from '../ui/BodyMap';
import { Help } from '../ui/Help';
import { Icon } from '../ui/icons';
import { NumberField, Screen, Sheet, TopBar } from '../ui/kit';
import { PainSheet } from '../ui/Pain';
import { back, go } from '../ui/router';
import { finish, isSmart, patchActive, patchItem, savePain, Swap, usualKg } from './Workout';

const list = (i: ItemLog) => i.sets.filter((x) => x.done);
const text = (i: ItemLog, sets: { kg: number; reps: number }[]) => sets.map((x) => (i.loaded && x.kg ? `${num(x.kg)}\u00a0×\u00a0${x.reps}` : `${x.reps}`)).join(', ');
const unit = (i: ItemLog) => (i.rx.unit === 'sec' ? 'с' : 'раз');
const feelOf = (i: ItemLog, rir: number | null | undefined): Feel | null => (rir === null || rir === undefined ? null : rir === 0 ? 'hard' : rir >= easyRir(i.rx) ? 'easy' : 'ok');

/** Рассказ о тренировке целиком: по списку или своими словами. По нему считаем следующие веса. */
export function Report() {
  const s = useStore();
  const a = s.active;
  const [said, setSaid] = useState('');
  const [used, setUsed] = useState('');
  const [feel, setFeel] = useState<Feel | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [swap, setSwap] = useState<number | null>(null);
  const [pain, setPain] = useState<{ n: number | null; place: HurtPlace | null } | null>(null);
  const [odd, setOdd] = useState<string[]>([]);
  const [bad, setBad] = useState('');
  useEffect(() => { if (!a) go('', true); }, [a]);
  const story = useMemo(() => (a ? parseStory(said, a.workout.items) : null), [said, a]);
  if (!a || !story) return null;
  const { items } = a.workout;
  const baza = isSmart(a.workout);
  const found = story.items.length > 0 || story.all;
  const pending = found && used !== said;
  const empty = items.filter(noAnswer).length;
  const any = items.some((i) => list(i).length);
  const hurts = a.hurts ?? [];
  const safe = new Set([...hurts.map((h) => h.place), ...s.hurts.map((h) => h.place)]);
  const ache = baza ? placesIn(said).filter((x) => !safe.has(x)) : [];
  const fill = (x: Story) => { patchActive((q) => ({ ...q, rest: null, workout: { ...q.workout, items: applyStory(q.workout.items, x, Date.now()) } })); setUsed(said); setOpen(null); };
  const done = (checked = false) => {
    const ask = checked ? [] : odds(s, items);
    if (ask.length) { setOdd(ask); return; }
    setOdd([]);
    try { finish(said, feel ?? undefined); } catch (e) { setBad((e as Error).message); }
  };
  return (
    <Screen className="report">
      <TopBar onBack={() => back('workout')}><small className="mu">{a.workout.name}</small></TopBar>
      <div className="head"><h1>Как прошло?</h1><p>Отметь, что сделал и по сколько раз. По этому посчитаем следующую тренировку: прибавить, оставить или облегчить.</p></div>

      <section className="card col">
        <h2>Своими словами</h2>
        <textarea className="say" aria-label="Как прошло" rows={3} maxLength={1000} value={said} placeholder={example(items)} onChange={(e) => setSaid(e.target.value)} />
        <Help text={said} />
        {found && (
          <div className="told" role="status">
            <small className="mu">{pending ? 'Понял так:' : 'Записал ниже, проверь:'}</small>
            {story.items.map((x) => <p key={x.n}><b>{title(items[x.n].card)}</b> {x.skip ? 'не делал' : [x.sets && text(items[x.n], x.sets), x.rir === 0 ? 'на пределе' : x.rir !== undefined && `запас ${x.rir}`].filter(Boolean).join(', ')}</p>)}
            {story.all && <p>{story.items.length ? 'Остальное по плану' : 'Всё по плану'}</p>}
          </div>
        )}
        {story.unknown.length > 0 && <p className="note" role="status">Не понял: «{story.unknown.join('», «')}». Впиши это в списке ниже.</p>}
        {ache.map((x) => <button type="button" className="btn-s up" key={x} onClick={() => setPain({ n: null, place: x })}><Icon n="warn" s={18} />Похоже, болит: {PLACE[x].name.toLowerCase()}. Беречь?</button>)}
        {pending && <button type="button" className="btn second" onClick={() => fill(story)}>Записать так</button>}
        <p className="note">Можно надиктовать с клавиатуры. Сам текст не сохраняем.</p>
      </section>

      {empty > 1 && <button type="button" className="btn second" onClick={() => fill({ items: [], unknown: [], all: true })}>{any ? 'Остальное сделал по плану' : 'Сделал всё по плану'}</button>}
      {items.map((i, n) => (
        <Row key={`${n}-${i.card}`} i={i} n={n} open={open === n} setOpen={(x) => setOpen(x ? n : null)} baza={baza} onSwap={() => setSwap(n)} onPain={() => setPain({ n, place: null })} />
      ))}

      {baza && (
        <fieldset className="chips three">
          <legend>Как нагрузка в целом?</legend>
          <div>{([['easy', 'Легко'], ['ok', 'В самый раз'], ['hard', 'Слишком тяжело']] as const).map(([v, t]) => <button type="button" key={v} aria-pressed={feel === v} onClick={() => setFeel(feel === v ? null : v)}>{t}</button>)}</div>
          <p className="mu" role="status">{feel === 'easy' ? 'Где вышли все повторы, прибавим смелее.' : feel === 'hard' ? 'Прибавлять не будем. Второй раз подряд сделает неделю лёгкой.' : feel === 'ok' ? 'Прибавим там, где вышли все повторы.' : ''}</p>
        </fieldset>
      )}
      {baza && (
        <section className="card col">
          <h2>Что-то болело?</h2>
          {hurts.map((h) => (
            <div className="between" key={h.place}><span>{h.place === 'other' ? 'Запомним и спросим в следующий раз' : `Будем беречь ${PLACE[h.place].low}`}</span>
              <button type="button" className="link" onClick={() => patchActive((q) => ({ ...q, hurts: q.hurts?.filter((x) => x.place !== h.place) }))}>Убрать</button></div>
          ))}
          <button type="button" className="btn-s up" onClick={() => setPain({ n: null, place: null })}><Icon n="warn" s={18} />{hurts.length ? 'Ещё одно место' : 'Отметить боль'}</button>
        </section>
      )}
      {bad && <p className="note" role="alert">{bad}</p>}
      {any && empty > 0 && !pending && <p className="note">Без ответа {empty} {plural(empty, 'упражнение', 'упражнения', 'упражнений')}: посчитаем, что {empty === 1 ? 'его' : 'их'} не было.</p>}
      <div className="bottom">
        {pending
          ? <button type="button" className="btn" onClick={() => fill(story)}>Записать рассказ</button>
          : <button type="button" className="btn" disabled={!any} onClick={() => done()}>{any ? 'Закончить и посчитать' : 'Отметь хотя бы одно упражнение'}</button>}
      </div>

      {swap !== null && <Swap n={swap} onClose={() => setSwap(null)} onSkip={() => { patchItem(swap, (i) => ({ ...i, skipped: true })); setSwap(null); }} />}
      {pain && <PainSheet place={pain.place} needPlace={pain.n === null} onClose={() => setPain(null)} onSave={(p) => { savePain(pain.n, p); setPain(null); if (p.kind === 'stop') done(true); }} />}
      {odd.length > 0 && (
        <Sheet title="Проверь число" onClose={() => setOdd([])}>
          <h2>Проверь числа</h2>
          {odd.map((x) => <p key={x}>{x}</p>)}
          <p className="mu">Следующий вес считаем по этой записи, поэтому опечатка собьёт план.</p>
          <button type="button" className="btn" onClick={() => setOdd([])}>Исправить</button>
          <button type="button" className="btn second" onClick={() => done(true)}>Всё верно</button>
        </Sheet>
      )}
    </Screen>
  );
}

function odds(s: State, items: ItemLog[]): string[] {
  return items.flatMap((i) => {
    // Обычный вес берём без сегодняшних подходов, иначе опечатка сравнится сама с собой.
    const usual = usualKg(s, { ...i, sets: [] });
    const q = list(i).map((x) => oddSet(i, x, usual)).find(Boolean);
    return q ? [`${title(i.card)}. ${q}`] : [];
  });
}
/** Пример из сегодняшних упражнений: видно, как писать. */
function example(items: ItemLog[]): string {
  const [x, y] = [items.find((i) => i.loaded), items.find((i) => !i.loaded) ?? items[1]];
  const name = (i: ItemLog) => title(i.card).toLowerCase();
  return `Например: ${[x && `${name(x)} ${num(x.sets[0]?.kg || 20)} кг, ${x.rx.sets} по ${x.rx.lo}`, y && y !== x && `${name(y)} не делал`].filter(Boolean).join(', ')}`;
}

function Row({ i, n, open, setOpen, baza, onSwap, onPain }: { i: ItemLog; n: number; open: boolean; setOpen: (x: boolean) => void; baza: boolean; onSwap: () => void; onPain: () => void }) {
  const sets = list(i);
  // Пишем словами: в записи «5×3» не видно, где подходы, а где повторы.
  const plan = `${i.rx.sets} ${plural(i.rx.sets, 'подход', 'подхода', 'подходов')} по ${i.rx.lo === i.rx.hi ? i.rx.lo : `${i.rx.lo}–${i.rx.hi}`}${i.rx.unit === 'sec' ? ' с' : ''}${i.rx.per ? ` ${i.rx.per}` : ''}`;
  const kg = i.sets[0]?.kg;
  const lost = needsKg(i);
  const write = (x: { kg: number; reps: number }[], rir?: number | null) => patchItem(n, (q) => (x.length ? writeSets(q, x, Date.now(), rir) : { ...q, sets: q.sets.map((y) => ({ ...y, done: false, rir: null })) }));
  const edit = () => { if (!sets.length) write([{ kg: lost ? 0 : kg ?? 0, reps: i.sets[0]?.reps ?? i.rx.lo }]); setOpen(true); };
  const now = feelOf(i, sets.at(-1)?.rir);
  const rate = (v: Feel) => write(sets, now === v ? null : v === 'easy' ? easyRir(i.rx) : v === 'ok' ? i.rx.reserve[1] : 0);
  const name = title(i.card);
  return (
    <section className="card col rep" aria-label={name}>
      <div className="change"><Thumb id={i.card} /><span className="grow"><b>{name}</b><small className="mu">План: {plan}{i.loaded && !!kg && !lost ? `, ${num(kg)}\u00a0кг` : ''}</small></span></div>
      {i.skipped && !sets.length ? (
        <div className="between"><span className="mu">Не делал</span><button type="button" className="link" onClick={() => patchItem(n, (q) => ({ ...q, skipped: false }))}>Вернуть</button></div>
      ) : !sets.length ? (
        <>
          <div className="pair">
            {!lost && <button type="button" className="btn-s up" onClick={() => patchItem(n, (q) => asPlanned(q, Date.now()))}>По плану</button>}
            <button type="button" className="btn-s up" onClick={edit}>{lost ? 'Вписать вес' : 'Иначе'}</button>
            <button type="button" className="btn-s up" onClick={() => patchItem(n, (q) => ({ ...q, skipped: true }))}>Не делал</button>
          </div>
          {baza && <button type="button" className="btn-text" onClick={onSwap}>Делал другое упражнение</button>}
        </>
      ) : (
        <>
          {open ? (
            <div className="rep-sets">
              {sets.map((x, k) => (
                <div key={k}>
                  <small className="mu">{k + 1}</small>
                  {i.loaded && <><NumberField label={`${name}, подход ${k + 1}: вес, кг`} value={x.kg || null} placeholder="кг" max={999} onChange={(v) => write(sets.map((y, q) => (q === k || (q > k && y.kg === x.kg) ? { ...y, kg: v } : y)))} /><small className="mu">кг ×</small></>}
                  <NumberField label={`${name}, подход ${k + 1}: ${i.rx.unit === 'sec' ? 'секунды' : 'повторы'}`} value={x.reps} min={1} max={999} onChange={(v) => write(sets.map((y, q) => (q === k ? { ...y, reps: Math.round(v) } : y)))} />
                  <small className="mu">{unit(i)}</small>
                  <button type="button" className="ib" aria-label={`Убрать подход ${k + 1}`} onClick={() => { write(sets.filter((_, q) => q !== k)); if (sets.length === 1) setOpen(false); }}><Icon n="x" s={18} /></button>
                </div>
              ))}
              <div className="pair"><button type="button" className="btn-s up" onClick={() => write([...sets, { kg: sets.at(-1)!.kg, reps: sets.at(-1)!.reps }])}>Ещё подход</button><button type="button" className="btn-s up" onClick={() => setOpen(false)}>Готово</button></div>
            </div>
          ) : (
            <div className="between"><b>{text(i, sets)}{i.loaded ? '' : ` ${unit(i)}`}{i.loaded && !sets.some((x) => x.kg) ? ' без веса' : ''}</b><button type="button" className="link" aria-label={`Изменить: ${name}`} onClick={() => setOpen(true)}>Изменить</button></div>
          )}
          {i.rx.unit === 'reps' && (
            <div className="feel" role="group" aria-label={`${name}: как далось`}>
              {([['easy', 'Легко'], ['ok', 'Нормально'], ['hard', 'На пределе']] as const).map(([v, t]) => <button type="button" key={v} aria-pressed={now === v} onClick={() => rate(v)}>{t}</button>)}
            </div>
          )}
        </>
      )}
      {baza && (sets.length > 0 || i.skipped) && <button type="button" className={i.pain ? 'btn-text hurt' : 'btn-text'} onClick={onPain}>{i.pain ? 'Боль отмечена. Изменить' : 'Было больно'}</button>}
    </section>
  );
}
