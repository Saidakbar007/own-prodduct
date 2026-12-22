import { useState } from 'react';
import type { KnowledgeCard } from '../content/kb';
import { MIX, PARTS, PHRASE, phraseOf, PILES, SEND, STAIRS } from './explainData';
import { Icon } from './icons';

/** Живой помощник к карточке: готовая фраза, шаги, кучки. Таймер живёт отдельным экраном в Tools. Ничего не сохраняет, слова и числа берёт из самой карточки. */
export function Explain({ c }: { c: KnowledgeCard }) {
  const phrase = PHRASE.has(c.id) ? phraseOf(c.action) : null;
  if (phrase) return <Phrase text={phrase} send={SEND.has(c.id)} />;
  if (PARTS[c.id]) return <Parts list={PARTS[c.id]} />;
  if (c.id === PILES.id) return <Piles />;
  if (c.id === STAIRS.id) return <Stairs />;
  if (c.id === MIX.id) return <Mix />;
  return null;
}

function Phrase({ text, send }: { text: string; send: boolean }) {
  const [copied, setCopied] = useState<boolean | null>(null);
  const copy = () => { navigator.clipboard?.writeText(text).then(() => setCopied(true), () => setCopied(false)) ?? setCopied(false); };
  return (
    <section className="ex">
      <span className="typing" aria-hidden="true"><i /><i /><i /></span>
      <p className="bubble">{text}</p>
      {send && <button type="button" className="btn second" onClick={copy}>{copied ? 'Скопировано' : copied === false ? 'Не вышло. Выдели текст сам' : 'Скопировать'}</button>}
    </section>
  );
}

function Parts({ list }: { list: readonly string[] }) {
  const [on, setOn] = useState<number[]>([]);
  return (
    <section className="ex" aria-label="По частям">
      {list.map((t, i) => {
        const did = on.includes(i);
        return <button type="button" className="part" role="checkbox" aria-checked={did} key={t} onClick={() => setOn(did ? on.filter((x) => x !== i) : [...on, i])}><i>{did ? <Icon n="check" s={18} w={2.8} /> : i + 1}</i><span>{t}</span></button>;
      })}
    </section>
  );
}

function Piles() {
  const [n, setN] = useState([0, 0, 0]);
  return (
    <section className="ex">
      <p className="mu">Листай траты и нажимай на свою кучку.</p>
      <div className="piles">
        {PILES.list.map((t, i) => (
          <button type="button" key={t} aria-label={`${t}: ${n[i]}`} onClick={() => setN(n.map((x, k) => (k === i ? x + 1 : x)))}>
            {n[i] > 0 && <b className="mark">{n[i]}</b>}
            {Array.from({ length: Math.min(6, n[i]) }, (_, k) => <i key={k} />)}
            <span>{t}</span>
          </button>
        ))}
      </div>
      {n.some(Boolean) && <button type="button" className="btn-text" onClick={() => setN([0, 0, 0])}>Начать сначала</button>}
    </section>
  );
}

function Stairs() {
  return (
    <section className="ex">
      <div className="stairs" role="img" aria-label="Пять ступеней от лёгкой к трудной, первая на сегодня">
        {Array.from({ length: STAIRS.steps }, (_, i) => <i key={i} style={{ height: `${20 + (i * 80) / (STAIRS.steps - 1)}%`, '--i': i } as React.CSSProperties} />)}
      </div>
      <div className="between"><small className="mark">Сегодня</small><small className="mu">Самое трудное</small></div>
    </section>
  );
}

function Mix() {
  const [mixed, setMixed] = useState(false);
  return (
    <section className="ex">
      <div className="mix" role="img" aria-label={mixed ? 'Задачи разных тем вперемешку' : 'Задачи сложены по темам'}>
        {MIX.order.map((to, i) => <i key={i} className={`k${Math.floor(i / 3)}`} style={{ left: `${(mixed ? to : i) * 11.25}%` }}>{'АБВ'[Math.floor(i / 3)]}</i>)}
      </div>
      <button type="button" className="btn second" onClick={() => setMixed(!mixed)}>{mixed ? 'Сложить по темам' : 'Перемешать'}</button>
    </section>
  );
}
