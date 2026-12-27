import { kb, URGENT_CARDS, type KnowledgeCard } from '../content/kb';
import { Icon } from './icons';

const NUMBERS = /\b(112|103|102|1146)\b/;
/** Номера экстренных служб в тексте карточки становятся кнопкой звонка. */
export function Phones({ text }: { text: string }) {
  return <>{text.split(NUMBERS).map((t, i) => (i % 2 ? <a key={i} className="tel" href={`tel:${t}`}>{t}</a> : t))}</>;
}

export function CallNow({ c }: { c: KnowledgeCard }) {
  if (!URGENT_CARDS.has(c.id)) return null;
  return <Calls list={[...new Set(`${c.action} ${c.doctor}`.match(new RegExp(NUMBERS, 'g')) ?? [])]} />;
}

export function Calls({ list }: { list: string[] }) {
  return (
    <nav className="calls" aria-label="Позвонить">
      {list.map((n) => <a key={n} href={`tel:${n}`}><Icon n="phone" s={24} /><b>{n}</b><small>{kb.emergency.numbers[n]}</small></a>)}
    </nav>
  );
}
