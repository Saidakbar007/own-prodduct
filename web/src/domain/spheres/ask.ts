import study from '../../content/spheres/study/ask.json' with { type: 'json' };
import money from '../../content/spheres/money/ask.json' with { type: 'json' };
import talk from '../../content/spheres/talk/ask.json' with { type: 'json' };
import career from '../../content/spheres/career/ask.json' with { type: 'json' };
import calm from '../../content/spheres/calm/ask.json' with { type: 'json' };
import character from '../../content/spheres/character/ask.json' with { type: 'json' };
import { daysBetween } from '../dates';
import type { Deep, Life, SphereId } from './types';

/** say: ответ словами приложения, из него собирается причина «почему это тебе». */
export interface Opt { v: string; t: string; sub?: string; say?: string }
export interface Ask {
  id: string;
  t: string;
  sub?: string;
  type: 'one' | 'many' | 'date';
  /** Спрашивать и тогда, когда сфера дополнительная. */
  short?: boolean;
  options?: Opt[];
  /** Только при таких ответах в этой же сфере. */
  when?: { id: string; in: string[] };
}

export const BUSY: Opt[] = [
  { v: 'school', t: 'Учусь в школе', say: 'учишься в школе' }, { v: 'uni', t: 'Учусь в колледже или вузе', say: 'учишься' },
  { v: 'work', t: 'Работаю', say: 'работаешь' }, { v: 'shifts', t: 'Работаю посменно', say: 'работаешь посменно' },
  { v: 'own', t: 'Своё дело', say: 'ведёшь своё дело' }, { v: 'kids', t: 'Дома маленькие дети', say: 'дома дети' },
  { v: 'seeking', t: 'Ищу работу', say: 'ищешь работу' }, { v: 'pension', t: 'На пенсии', say: 'на пенсии' },
];
export const HOME: Opt[] = [{ v: 'alone', t: 'Живу отдельно' }, { v: 'parents', t: 'С родителями', say: 'живёшь с родителями' }, { v: 'family', t: 'Со своей семьёй', say: 'дома семья' }, { v: 'dorm', t: 'В общежитии или с соседями', say: 'живёшь с соседями' }];
export const MONEY: Opt[] = [{ v: 'debt', t: 'Живу с долгами', say: 'есть долги' }, { v: 'tight', t: 'Впритык', say: 'денег впритык' }, { v: 'left', t: 'Немного остаётся', say: 'деньги остаются' }];
export const PEAK: Opt[] = [{ v: 'morning', t: 'Утром', say: 'больше сил утром' }, { v: 'day', t: 'Днём', say: 'больше сил днём' }, { v: 'evening', t: 'Вечером', say: 'больше сил вечером' }];
export const QUITS: Opt[] = [
  { v: 'tired', t: 'Устаю', sub: 'Начнём с дел до 5 минут', say: 'начинать легче с короткого' }, { v: 'sudden', t: 'Появляются срочные дела', sub: 'Возьмём то, что легко переставить', say: 'дела часто сбивают план' },
  { v: 'bored', t: 'Становится скучно', sub: 'Больше живых заданий', say: 'быстро становится скучно' }, { v: 'forget', t: 'Забываю', sub: 'Привяжем к тому, что ты и так делаешь', say: 'легко забыть' },
  { v: 'much', t: 'Беру слишком много сразу', sub: 'На первой неделе будет одно дело', say: 'раньше дел было слишком много' },
];

export interface SphereAsk { name: string; voice: string; ask: string; goals: Opt[]; questions: Ask[] }
/** Вопросы сферы лежат рядом с её методами: content/spheres/<сфера>/ask.json. */
export const ASK = { study, money, talk, career, calm, character } as unknown as Record<SphereId, SphereAsk>;
export const voice = (who: SphereId | 'body') => (who === 'body' ? 'Тренер' : ASK[who].voice);
/** Прежние сферы знаний и новые сферы с программами. */
export const OLD: Record<string, SphereId> = { Учёба: 'study', Внимание: 'study', Деньги: 'money', Общение: 'talk', Карьера: 'career', Стресс: 'calm', 'Характер и смысл': 'character' };

/** Вопросы и ответы только для взрослых: проценты, кредиты и обязательные платежи. */
const ADULT = new Set(['money.percent', 'money.bills', 'money.debts:bank', 'money.debts:instal', 'money.debts:late']);
/** Вопросы сферы: по главной все, по дополнительной только короткие. До 18 лет без взрослых. */
export function deepAsks(id: SphereId, deep: Deep, main: boolean, minor = false): Ask[] {
  const a = deep[id] ?? {};
  const list = ASK[id].questions.filter((q) => (main || q.short) && (!q.when || q.when.in.includes(String(a[q.when.id] ?? ''))) && !(minor && ADULT.has(`${id}.${q.id}`)))
    .map((q) => (minor && q.options ? { ...q, options: q.options.filter((o) => !ADULT.has(`${id}.${q.id}:${o.v}`)) } : q));
  return [{ id: 'goal', t: `${ASK[id].name}: чего хочешь?`, type: 'one', options: ASK[id].goals, short: true }, ...list];
}

/** Ответы спорят друг с другом: не запрещаем, а показываем. step: на каком вопросе это видно. */
export function clash(life: Life, deep: Deep, step: string): string {
  const c = deep.career ?? {}, debt = life.money === 'debt' && deep.money?.goal === 'cushion';
  if (step === 'career.exp' && c.goal === 'grow' && c.exp === 'none') return 'Цель «Расти на своём месте» подходит, когда работа уже есть. Для начала ближе «Первая работа или стажировка».';
  if (step === 'career.exp' && c.goal === 'first' && c.exp === 'years') return 'Цель у тебя «Первая работа», а опыта больше двух лет. Возможно, ближе «Сменить работу».';
  if (step === 'money.goal' && debt) return 'В ответах есть долги, а цель «Собрать запас». Если платить трудно, начни с цели «Закрыть долги»: небольшой запас можно собрать и потом.';
  return '';
}
const fromOpts = (group: string, list: Opt[]) => list.map((o) => [`${group}:${o.v}`, o.say ?? ''] as const);
/** Факты, которые считаем сами, а не спрашиваем. */
const COUNTED: [string, string][] = [
  ['ride:transit', 'есть дорога, где руки свободны'], ['ride:passenger', 'есть дорога, где руки свободны'], ['ride:drive', 'ты за рулём'], ['ride:walk', 'ходишь пешком'], ['ride:none', ''],
  ['quiet:yes', 'есть тихое место'], ['quiet:no', 'дома шумно'], ['night', 'бывают ночные смены'], ['minor', ''],
  ['study.exam:eve', 'экзамен завтра'], ['study.exam:week', 'экзамен меньше чем через неделю'], ['study.exam:month', 'экзамен в этом месяце'], ['study.exam:far', 'до экзамена есть время'],
];
/** Все факты, на которые может ссылаться метод, и как их назвать человеку. */
export const FACTS = new Map<string, string>([
  ...fromOpts('busy', BUSY), ...fromOpts('home', HOME), ...fromOpts('money', MONEY), ...fromOpts('peak', PEAK), ...fromOpts('quits', QUITS), ...COUNTED,
  ...Object.entries(ASK).flatMap(([id, s]) => [...fromOpts(`${id}.goal`, s.goals), ...s.questions.flatMap((q) => fromOpts(`${id}.${q.id}`, q.options ?? []))]),
]);

const at = (d: string) => new Date(`${d}T12:00`).getTime();
/** Дней до даты. Прошедшая дата больше ни на что не влияет. */
export function daysLeft(deep: Deep, today: string): number | null {
  const d = deep.study?.date;
  if (typeof d !== 'string' || deep.study?.goal !== 'exam') return null;
  const n = daysBetween(at(today), at(d));
  return n >= 0 ? n : null;
}
/** Дата экзамена уже прошла, а новой цели нет: готовить не к чему, спрашиваем, что дальше. */
export const examOver = (s: { life: Life; deep: Deep }, today: string): boolean =>
  [s.life.main, ...s.life.more].includes('study') && s.deep.study?.goal === 'exam' && typeof s.deep.study.date === 'string' && daysLeft(s.deep, today) === null;
/** Ответы, которые человек видит в своём списке. Вопрос скрылся после смены цели или возраста: старый ответ на план не влияет. */
function seen(id: SphereId, deep: Deep, minor: boolean): [string, string][] {
  let a = deep[id] ?? {};
  for (let n = -1; n !== Object.keys(a).length;) {
    n = Object.keys(a).length;
    const asks = new Map(deepAsks(id, { [id]: a }, true, minor).map((q) => [q.id, q]));
    a = Object.fromEntries(Object.entries(a).filter(([k]) => asks.has(k)).map(([k, v]) => { const o = asks.get(k)!.options; const ok = (x: string) => !o || o.some((y) => y.v === x); return [k, Array.isArray(v) ? v.filter(ok) : v] as const; }).filter(([k, v]) => Array.isArray(v) || !asks.get(k)!.options || asks.get(k)!.options!.some((y) => y.v === v)));
  }
  return Object.entries(a).filter(([k]) => k !== 'date').flatMap(([k, v]) => [v].flat().map((x) => [k, x] as [string, string]));
}
export function facts(life: Life, deep: Deep, today: string, minor: boolean): Set<string> {
  const f = new Set<string>(life.busy.map((b) => `busy:${b}`));
  f.add(`ride:${life.ride.by}`);
  if (life.home) f.add(`home:${life.home}`);
  if (life.quiet !== null) f.add(`quiet:${life.quiet ? 'yes' : 'no'}`);
  if (life.money) f.add(`money:${life.money}`);
  if (life.peak) f.add(`peak:${life.peak}`);
  if (life.quits) f.add(`quits:${life.quits}`);
  if (life.blocks.some((b) => b.to > 1440)) f.add('night');
  if (minor) f.add('minor');
  for (const id of [life.main, ...life.more]) {
    for (const [k, v] of seen(id, deep, minor)) f.add(`${id}.${k}:${v}`);
  }
  const n = daysLeft(deep, today);
  if (n === 1) f.add('study.exam:eve');
  if (n !== null) f.add(`study.exam:${n <= 7 ? 'week' : n <= 31 ? 'month' : 'far'}`);
  return f;
}
