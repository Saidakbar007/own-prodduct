import { useState } from 'react';
import { PLACE, RED, RED_TEXT } from '../content/injury';
import { PLACES } from '../domain/hurts';
import type { Hurt, HurtPlace } from '../domain/types';
import { Icon } from './icons';
import { Sheet } from './kit';
import { Calls, Phones } from './Phones';

export interface Pain { pain: 8 | 5 | 2; place: HurtPlace | null; kind: Hurt['kind'] }

/** Где болит и какая это боль. Одна панель для тренировки, отчёта после неё и страницы мест. */
export function PainSheet({ place: first = null, needPlace = false, next = '', onSave, onEnd, onClose }: {
  place?: HurtPlace | null; needPlace?: boolean; /** Что добавить к кнопкам: «: дальше». */ next?: string; onSave: (p: Pain) => void; onEnd?: () => void; onClose: () => void;
}) {
  const [place, setPlace] = useState<HurtPlace | null>(first);
  const [old, setOld] = useState(false);
  const [red, setRed] = useState(false);
  const save = (pain: Pain['pain']) => onSave({ pain, place, kind: old ? 'old' : 'new' });
  const no = needPlace && !place;
  return (
    <Sheet title="Больно" onClose={onClose}>
      <h2>{first ? 'Расскажи о боли' : 'Положи вес и сядь'}</h2>
      {!first && <p>Не проверяй боль ещё одним подходом.</p>}
      <p className="alert"><Icon n="warn" /><span><Phones text="Боль в груди, обморок, сильная одышка в покое: вызывай скорую, 103 или 112." /></span></p>
      <fieldset className="chips">
        <legend>Где болит?</legend>
        <div>{PLACES.map((x) => <button type="button" key={x} aria-pressed={place === x} onClick={() => setPlace(place === x ? null : x)}>{x === 'hip' ? 'Таз и бедро' : PLACE[x].name}</button>)}</div>
      </fieldset>
      {place && (
        <fieldset className="chips">
          <legend>Раньше бывала?</legend>
          <div><button type="button" aria-pressed={!old} onClick={() => setOld(false)}>Появилась сейчас</button><button type="button" aria-pressed={old} onClick={() => setOld(true)}>Старая, знакомая</button></div>
        </fieldset>
      )}
      <label className="check"><input type="checkbox" checked={red} onChange={(e) => setRed(e.target.checked)} /><span>{RED}</span></label>
      {red ? (
        <>
          <div className="alert" role="alert"><Icon n="warn" /><p>{RED_TEXT}</p></div>
          <Calls list={['103', '112']} />
          <button type="button" className="btn" onClick={() => onSave({ pain: 8, place: place ?? 'other', kind: 'stop' })}>{onEnd ? 'Закончить тренировку' : 'Понятно'}</button>
        </>
      ) : (
        <>
          <p className="note">{place && place !== 'other' ? `Будем беречь ${PLACE[place].low}: упражнения, которые его нагружают, заменим, пока не пройдёт. Место запомним на этом телефоне.` : 'Вес в этом упражнении не прибавим. Повторится боль, заменим его.'}</p>
          <button type="button" className="btn" disabled={no} onClick={() => save(8)}>Боль резкая или сильная{next}</button>
          <button type="button" className="btn second" disabled={no} onClick={() => save(5)}>Мешает делать{next}</button>
          <button type="button" className="btn second" onClick={() => save(2)}>Слегка, не мешает</button>
          {onEnd && <button type="button" className="btn second" onClick={onEnd}>Закончить тренировку</button>}
        </>
      )}
      <button type="button" className="btn-text" onClick={onClose}>Вернуться</button>
    </Sheet>
  );
}
