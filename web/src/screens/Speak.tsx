import { useEffect, useRef, useState } from 'react';
import interview from '../content/spheres/career/tool.json';
import minute from '../content/spheres/talk/tool.json';
import { fmtDay } from '../domain/dates';
import { markTool } from '../domain/spheres/engine';
import { ageOf } from '../domain/spheres/person';
import { getState, useStore } from '../domain/store';
import { clips, dropClip, MAX_SECS, record, saveClip, type Clip, type VoiceTool } from '../domain/voice';
import { Icon } from '../ui/icons';
import { Screen, Seg, TopBar } from '../ui/kit';
import { useToday } from '../ui/now';
import { back } from '../ui/router';
import { primeSound, signal, useWakeLock } from '../ui/signal';
import { update, useSpheres } from '../ui/useSpheres';

interface Q { t: string; level: number; min_age?: number }
const TOOL: Record<VoiceTool, { name: string; about: string; secs: number; items: Q[]; check: string[]; home: string; again: string }> = {
  minute: { name: 'Минута', about: 'Одна тема, одна минута вслух. Можно никому не показывать.', secs: 60, ...minute, home: 'path/talk', again: 'Другая тема' },
  interview: { name: 'Собеседование', about: 'Случайный вопрос и две минуты на ответ. Что было, что сделано тобой, что вышло.', secs: 120, ...interview, home: 'path/career', again: 'Другой вопрос' },
};
const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
const pick = (list: Q[], not = '') => { const x = list.filter((q) => q.t !== not); return x[Math.floor(Math.random() * x.length)] ?? list[0]; };
type Rec = Awaited<ReturnType<typeof record>>;

/** Говорим вслух на время. Запись только по отдельной кнопке, без оценки голоса. */
export function Speak({ tool }: { tool: VoiceTool }) {
  const T = TOOL[tool];
  const s = useStore();
  const x = useSpheres(useToday());
  const items = (level: string) => T.items.filter((q) => q.level === Number(level) && (q.min_age ?? 0) <= Math.max(14, ageOf(getState())));
  const [level, setLevel] = useState('0');
  const [q, setQ] = useState(() => pick(items('0')));
  const [until, setUntil] = useState<number | null>(null);
  const [left, setLeft] = useState(T.secs);
  const [after, setAfter] = useState(false);
  const [fail, setFail] = useState('');
  const [list, setList] = useState<Clip[]>([]);
  const [asking, setAsking] = useState(false);
  const rec = useRef<Rec | null>(null);
  const alive = useRef(true);
  useWakeLock();
  const load = () => void clips(tool).then((c) => alive.current && setList(c));
  useEffect(() => { alive.current = true; load(); return () => { alive.current = false; rec.current?.cancel(); }; /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const end = async (secs: number) => {
    setUntil(null);
    setAfter(true);
    const r = rec.current;
    rec.current = null;
    if (x) update((y) => markTool(y, x.ctx, x.day, tool));
    if (!r) return;
    try { await saveClip({ tool, at: Date.now(), title: q.t, secs, blob: await r.stop() }); } catch { if (alive.current) setFail('Запись не сохранилась: на телефоне мало места или закрыт доступ.'); }
    load();
  };
  useEffect(() => {
    if (until === null) return;
    const t = setInterval(() => { const n = Math.max(0, Math.ceil((until - Date.now()) / 1000)); setLeft(n); if (!n) { signal(); void end(T.secs); } }, 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [until]);
  const start = async (voice: boolean) => {
    primeSound();
    setFail('');
    if (voice) {
      setAsking(true);
      try {
        const r = await record();
        if (!alive.current) { r.cancel(); return; }
        rec.current = r;
      } catch { setFail('Микрофон закрыт. Говори без записи, упражнение от этого не хуже. Открыть его можно в настройках телефона.'); setAsking(false); return; }
      setAsking(false);
    }
    setAfter(false);
    setLeft(T.secs);
    setUntil(Date.now() + T.secs * 1000);
  };
  const next = () => { setQ(pick(items(level), q.t)); setAfter(false); setLeft(T.secs); };
  const on = until !== null;
  const noVoice = tool === 'minute' && s.spheres?.deep.talk?.voice === 'no';
  return (
    <Screen className="onb exam">
      <TopBar onBack={() => back(T.home)}><small>{T.name}</small></TopBar>
      <h1 className="rise" key={q.t}>{q.t}</h1>
      {!on && !after && <p className="lead">{T.about}</p>}
      <section className={`card speak${on ? ' on' : ''}`}>
        <b role="timer">{mmss(left)}</b>
        <small aria-live="polite">{on ? (rec.current ? 'Идёт запись. Она остаётся на телефоне' : 'Говори вслух') : after ? 'Готово' : tool === 'minute' ? 'Минута на тему' : 'До двух минут на ответ'}</small>
      </section>
      {after && <section className="card col"><h2>Спроси себя</h2><ul className="ok-list">{T.check.map((c) => <li key={c}><Icon n="check" s={18} />{c}</li>)}</ul></section>}
      {fail && <p className="note" role="status">{fail}</p>}
      {!on && !after && <Seg label="Сложность" value={level} options={[['0', 'Легче'], ['1', 'Обычно'], ['2', 'Сложнее']]} onChange={(v) => { setLevel(v); setQ(pick(items(v))); }} />}
      {!on && list.length > 0 && <Clips list={list} reload={load} />}
      <div className="bottom">
        {on ? <button type="button" className="btn" onClick={() => void end(T.secs - left)}>Закончить</button> : (
          <>
            <button type="button" className="btn" disabled={asking} onClick={() => (after ? next() : void start(false))}>{after ? T.again : `Начать, ${T.secs / 60} мин`}</button>
            {!after && !noVoice && <button type="button" className="btn second" disabled={asking} onClick={() => void start(true)}>Начать с записью голоса</button>}
            {after ? <button type="button" className="btn-text" onClick={() => back('')}>На сегодня хватит</button> : <button type="button" className="btn-text" onClick={next}>{T.again}</button>}
          </>
        )}
      </div>
    </Screen>
  );
}

/** Первая и последние записи. Слушаем по одной, удаляем одним нажатием. */
function Clips({ list, reload }: { list: Clip[]; reload: () => void }) {
  const [src, setSrc] = useState<{ id: number; url: string } | null>(null);
  useEffect(() => () => { if (src) URL.revokeObjectURL(src.url); }, [src]);
  const shown = [...list].reverse();
  return (
    <section className="card rows">
      <h2 className="day-h">Твои записи<small className="mu"> только на этом телефоне</small></h2>
      {shown.map((c) => (
        <div className="clip" key={c.id}>
          <button type="button" className="ib" aria-label={`Слушать: ${c.title}`} onClick={() => setSrc(src?.id === c.id ? null : { id: c.id, url: URL.createObjectURL(c.blob) })}><Icon n={src?.id === c.id ? 'x' : 'play'} s={20} /></button>
          <span><b>{c.title}</b><small className="mu">{c.id === list[0].id && list.length > 1 ? 'Первая, ' : ''}{fmtDay(c.at)}, {mmss(Math.min(MAX_SECS, c.secs))}</small></span>
          <button type="button" className="btn-text" aria-label={`Удалить запись: ${c.title}`} onClick={() => { setSrc(null); void dropClip(c.id).then(reload); }}>Удалить</button>
          {src?.id === c.id && <audio controls autoPlay src={src.url} />}
        </div>
      ))}
      <p className="note">Храним первую и пять последних. В копию данных записи не входят.</p>
    </section>
  );
}
