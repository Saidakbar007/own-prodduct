import { brainOf } from './baza';
import { META } from './exerciseMeta';
import { exercise } from './kb';
import { ALIAS, kindOf, type Kind } from './machines';

/** Десять наших упражнений в пакете не числятся: они со своим весом или гантелями. */
export const gear = (id: string): Kind => { const e = brainOf(id); return e ? kindOf(e) : META[id].load === 'db' ? 'free' : META[id].load === 'machine' ? 'machine' : 'body'; };

const norm = (s: string) => s.toLowerCase().replaceAll('ё', 'е');
export const split = (s: string) => norm(s).split(/[^a-zа-я0-9]+/).filter(Boolean);
/** Предлоги и общие слова ничего не ищут. */
const EMPTY = new Set(['на', 'в', 'во', 'с', 'со', 'из', 'за', 'к', 'от', 'до', 'для', 'и', 'или', 'по', 'у', 'под', 'упражнение', 'упражнения']);
export const stem = (w: string) => (w.length > 7 ? w.slice(0, -3) : w.length > 4 ? w.slice(0, -2) : w.length > 3 ? w.slice(0, -1) : w);

/** На чём делают: в названии этого часто нет. */
const LOAD: Record<string, string> = { bar: 'штанга гриф', db: 'гантель гантели гиря', band: 'резинка эспандер', body: 'свой вес', bag: 'рюкзак', added: 'турник брусья отягощение', assist: 'гравитрон' };
/** Привычные слова зала → что искать в названии и мышцах. */
const SAY: [RegExp, string[]][] = [
  [/^турник|^перекладин/, ['подтяг', 'вис', 'турник']],
  [/^бегов|^дорожк/, ['дорожк']],
  [/^гребл|^гребн/, ['гребн']],
  [/^трапец/, ['трапец', 'шраг']],
  [/^бицух/, ['бицепс']], [/^трицух/, ['трицепс']], [/^банк/, ['бицепс']],
  [/^попа$|^попу$|^жоп/, ['ягод']],
  [/^крыль/, ['широч', 'спин']],
  [/^бабочк/, ['бабочк', 'сведени']],
  [/^велик|^велос/, ['велотр']],
];

/** Сколько букв отличается, но не больше max. */
function far(a: string, b: string, max: number): boolean {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + Number(a[i - 1] !== b[j - 1]));
    row = next;
    if (Math.min(...row) > max) return true;
  }
  return row[b.length] > max;
}

const cache = new Map<string, string[]>();
export function wordsOf(id: string): string[] {
  let w = cache.get(id);
  if (!w) {
    const c = exercise(id);
    w = [...new Set(split(`${c.title} ${c.muscles} ${ALIAS[gear(id)]} ${LOAD[META[id].load] ?? ''}`))];
    cache.set(id, w);
  }
  return w;
}
export const near = (word: string, list: string[]) => list.some((x) => x.startsWith(word));
export const typo = (word: string, list: string[]) => word.length > 3 && list.some((x) => x.length > 3 && !far(word, x.slice(0, word.length), word.length > 6 ? 2 : 1));

/** Слово зала → что искать. Пусто: ищем само слово. */
export const slang = (w: string) => SAY.find(([re]) => re.test(w))?.[1];

/** Поиск упражнения словами из зала: без окончаний, с опечатками. Опечатки пробуем, только если точного слова нигде нет. */
export function matcher(q: string): (id: string) => boolean {
  const asked = split(q).filter((w) => !EMPTY.has(w));
  if (!asked.length) return () => true;
  const all = Object.keys(META);
  const tests = asked.map((w) => {
    const say = slang(w);
    if (say) return (id: string) => say.some((x) => near(x, wordsOf(id)));
    for (const x of [w, stem(w)]) if (all.some((id) => near(x, wordsOf(id)))) return (id: string) => near(x, wordsOf(id));
    return (id: string) => typo(stem(w), wordsOf(id));
  });
  return (id) => tests.every((t) => t(id));
}
