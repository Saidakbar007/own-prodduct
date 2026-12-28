import { useState } from 'react';
import { isCrisis } from '../content/danger';
import { fmtDay } from '../domain/dates';
import { markTool, noon } from '../domain/spheres/engine';
import type { Recall } from '../domain/spheres/types';
import { keepWord, kept, setWord, wordOf } from '../domain/spheres/words';
import { useStore } from '../domain/store';
import { Help } from '../ui/Help';
import { Icon } from '../ui/icons';
import { Screen, TopBar } from '../ui/kit';
import { useToday } from '../ui/now';
import { back, go } from '../ui/router';
import { update, useSpheres } from '../ui/useSpheres';

const REPLY: [Recall, string][] = [['no', 'Нет'], ['part', 'Частично'], ['yes', 'Да']];
const SAY: Record<Recall, string> = { yes: 'Слово сдержано.', part: 'Часть сделана, это тоже считается.', no: 'Бывает. Завтра возьми слово поменьше.' };

/** Одно обещание себе на день. Его можно уменьшить, стыдить за срыв не будем. */
export function Word() {
  const s = useStore();
  const x = useSpheres(useToday());
  const [text, setText] = useState<string | null>(null);
  if (!s.spheres) { queueMicrotask(() => go('', true)); return null; }
  if (!x) return <Screen><TopBar /><h1>Слово</h1></Screen>;
  const { sp, day } = x;
  const w = wordOf(sp, day);
  const edit = text !== null || !w;
  const v = text ?? '';
  const k = kept(sp, day);
  const past = sp.words.filter((q) => q.day !== day).slice(-7).reverse();
  return (
    <Screen className="onb">
      <TopBar onBack={() => back('path/character')}><small>Слово на сегодня</small></TopBar>
      {edit ? (
        <>
          <div className="head"><h1>{w ? 'Сделай слово меньше' : 'Что сделаешь сегодня?'}</h1><p>Одно дело, которое точно по силам. Лучше маленькое и сделанное.</p></div>
          <label className="field topics-in">Сегодня я<textarea rows={3} maxLength={140} value={v} onChange={(e) => setText(e.target.value)} placeholder="напишу первый абзац до обеда" /></label>
          {isCrisis(v) && <Help text={v} link />}
        </>
      ) : <><h1 className="promise">{w.t}</h1><p className="lead">{w.r ? SAY[w.r] : 'Вечером ответь честно. Тяжело: уменьши слово, это не поражение.'}</p></>}
      {k.of > 0 && <section className="card"><p className="know-n"><b>{k.yes}</b><span>из {k.of} сдержано за 4 недели</span></p></section>}
      {past.length > 0 && <section className="card rows">{past.map((q) => <p className="row" key={q.day}><span>{q.t}<small className="mu">{fmtDay(noon(q.day))}</small></span><b>{q.r ? REPLY.find(([r]) => r === q.r)![1] : 'без ответа'}</b></p>)}</section>}
      <div className="bottom">
        {edit ? <button type="button" className="btn" disabled={!v.trim()} onClick={() => { update((q) => setWord(q, day, v)); setText(null); }}>Беру</button>
          : w.r ? <button type="button" className="btn second" onClick={() => update((q) => keepWord(q, day, null))}>Изменить ответ</button>
            : <><p className="mu">Сделано?</p><div className="reply">{REPLY.map(([r, t]) => <button type="button" key={r} className={`btn${r === 'yes' ? '' : ' second'}`} onClick={() => update((q) => markTool(keepWord(q, day, r), x.ctx, day, 'word'))}>{t}</button>)}</div><button type="button" className="btn-text" onClick={() => setText(w.t)}><Icon n="minus" s={16} /> Уменьшить слово</button></>}
      </div>
    </Screen>
  );
}
