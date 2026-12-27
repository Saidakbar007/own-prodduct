/**
 * Рассказ о тренировке своими словами: «жим лёжа 80 3 по 10, присед 100х8х3, планку не делал».
 * Разбираем по правилам на телефоне и показываем, что поняли. Засчитываем только после согласия человека.
 */
import { near, slang, split, stem, typo, wordsOf } from '../content/find';
import { META } from '../content/exerciseMeta';
import { exercise } from '../content/kb';
import type { ItemLog, SetLog } from './types';

export interface Told { n: number; sets?: { kg: number; reps: number }[]; rir?: number; skip?: boolean }
export interface Story { items: Told[]; unknown: string[]; all: boolean }

const UNITS: Record<string, number> = { один: 1, одно: 1, одну: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, пяти: 5, шесть: 6, шести: 6, семь: 7, семи: 7, восемь: 8, восьми: 8, девять: 9, девяти: 9 };
const TEENS: Record<string, number> = { десять: 10, десяти: 10, одиннадцать: 11, двенадцать: 12, тринадцать: 13, четырнадцать: 14, пятнадцать: 15, шестнадцать: 16, семнадцать: 17, восемнадцать: 18, девятнадцать: 19 };
const TENS: Record<string, number> = { двадцать: 20, тридцать: 30, сорок: 40, пятьдесят: 50, шестьдесят: 60, семьдесят: 70, восемьдесят: 80, девяносто: 90 };
const HUNDREDS: Record<string, number> = { сто: 100, двести: 200, триста: 300 };

type Unit = 'kg' | 'rep' | 'set' | 'min' | null;
interface Num { v: number; unit: Unit; join: '' | 'x' | 'по' | 'на' }
type Token = { num: number } | { word: string };

/** Числа словами складываем: «сто двадцать пять» это 125. Диктовка часто пишет именно так. */
function tokens(text: string): Token[] {
  const raw = text.replace(/(\d),(5|25|50|75)(?!\d|\s*,\s*\d)/g, '$1.$2').match(/\d+(?:\.\d+)?|[a-zа-я]+|[×*]/g) ?? [];
  const out: Token[] = [];
  let level = 0;
  for (const w of raw) {
    if (/^\d/.test(w)) { out.push({ num: Number(w) }); level = 0; continue; }
    const rank = w in HUNDREDS ? 3 : w in TENS ? 2 : w in TEENS || w in UNITS ? 1 : 0;
    if (!rank) { out.push({ word: w }); level = 0; continue; }
    const v = HUNDREDS[w] ?? TENS[w] ?? TEENS[w] ?? UNITS[w];
    const last = out.at(-1);
    if (last && 'num' in last && level > rank && !(level === 2 && w in TEENS)) last.num += v; else out.push({ num: v });
    level = rank;
  }
  return out;
}

const UNIT: [RegExp, Unit][] = [[/^(кг|кило|килограмм\S*|kg)$/, 'kg'], [/^(раз|раза|разов|повт\S*|сек\S*)$/, 'rep'], [/^(подход\S*|сет|сета|сетов|серии|серия|серий)$/, 'set'], [/^(мин|минут\S*)$/, 'min']];
/** Слова рассказа, которые похожи на названия, но упражнений не значат. */
const TALK = /^(сделал\S*|делал\S*|потом|затем|еще|все|всё|было|был|была|очень|слишком|примерно|около|почти|каждый|каждую|каждой|рука|руку|руки|ногу|вес\S*|последн\S*|перв\S*|втор\S*|трет\S*|тренировк\S*|сегодня|хорошо|нормально|норм|так|как|там|мне|уже|только|плюс|план[ауе]?|планом|запас\S*|с|со|в|и|на|по|но|а|я|не|без|до|за|из|к|у|от|для|при|раз|под)$/;
/** Глаголы и сокращения зала → слово из названия. */
const VERB: [RegExp, string][] = [[/^подтян/, 'подтягивания'], [/^(присел|присяд|приседал)/, 'приседания'], [/^отжал/, 'отжимания'], [/^(жал|пожал)$/, 'жим'], [/^(тянул|потянул)/, 'тяга'], [/^стоял/, 'планка'], [/^(становая|становую|станов)$/, 'становая']];

type Test = (id: string) => number;
/** Насколько слово подходит упражнению: 2 за название, 1,5 за главную мышцу, 1 за остальные мышцы и снаряд. */
function test(raw: string, today: string[], loose: boolean): Test | null {
  const w = VERB.find(([re]) => re.test(raw))?.[1] ?? raw;
  const inTitle = new Map(today.map((id) => [id, split(exercise(id).title)]));
  const say = slang(w);
  const looks = say ? [say] : [[w], [stem(w)]];
  for (const list of looks) {
    if (list.some((x) => x.length < 3)) continue;
    const f: Test = (id) => (list.some((x) => near(x, inTitle.get(id) ?? split(exercise(id).title))) ? 2 : list.some((x) => near(x, split(exercise(id).muscles).slice(0, 1))) ? 1.5 : list.some((x) => near(x, wordsOf(id))) ? 1 : 0);
    if (today.some((id) => f(id))) return f;
  }
  if (loose && w.length > 4) {
    const f: Test = (id) => (typo(stem(w), inTitle.get(id) ?? []) ? 2 : 0);
    if (today.some((id) => f(id))) return f;
  }
  return null;
}
let titles: string[] | null = null;
/** Слово есть в названиях других упражнений: «жим ногами», когда сегодня только жим лёжа. */
const elsewhere = (w: string) => { titles ??= [...new Set(Object.keys(META).flatMap((id) => split(exercise(id).title)))]; return w.length > 3 && near(stem(w), titles); };

interface Chunk { names: string[]; tests: Test[]; other: number; nums: Num[]; skip: boolean; rir?: number; plan: boolean; text: string }
const chunk = (): Chunk => ({ names: [], tests: [], other: 0, nums: [], skip: false, plan: false, text: '' });

const LIMIT = { kg: 500, reps: 600, sets: 12 };

/** Числа рассказа → подходы. Порядок бывает любой: «80 3 по 10», «3х10х80», «60х10 70х8». */
function toSets(list: Num[], i: ItemLog): { kg: number; reps: number }[] | undefined {
  const loaded = !!i.loaded;
  const plan = i.sets.length || i.rx.sets;
  const kg0 = i.sets.find((x) => x.kg > 0)?.kg ?? 0;
  const out: { kg: number | null; reps: number }[] = [];
  let w: number | null = null, want = 0;
  const push = (n: number, r: number) => { for (let k = 0; k < Math.min(n, LIMIT.sets + 1); k++) out.push({ kg: w, reps: r }); want = 0; };
  const setWeight = (v: number) => { if (w === null) for (const x of out) x.kg ??= v; w = v; };
  /** Что из двух чисел подходы, а что повторы. */
  const pair = (a: number, b: number, join: Num['join']): [number, number] => {
    if (join === 'по') return [a, b];
    const cost = (s: number, r: number) => Math.abs(s - plan) + (r >= i.rx.lo && r <= i.rx.hi ? 0 : 2) + (s > 8 ? 9 : 0);
    return cost(a, b) <= cost(b, a) ? [a, b] : [b, a];
  };
  const groups: Num[][] = [];
  for (const x of list) if (x.join && groups.length) groups.at(-1)!.push(x); else groups.push([x]);
  groups.forEach((g, gi) => {
    for (const x of g) if (x.unit === 'min') { x.v *= 60; x.unit = 'rep'; }
    const kg = g.find((x) => x.unit === 'kg');
    if (kg) setWeight(kg.v);
    let sets = g.find((x) => x.unit === 'set')?.v ?? 0;
    const reps = g.filter((x) => x.unit === 'rep').map((x) => x.v);
    const free = g.filter((x) => !x.unit);
    const more = gi < groups.length - 1;
    if (free.length >= 3) {
      const last = free[free.length - 1].v;
      if (loaded && !kg) {
        if (free[0].v <= 8 && last > 30) setWeight(free.pop()!.v); else setWeight(free.shift()!.v);
      }
      const [s, r] = pair(free[0].v, free[1].v, free[1].join);
      push(s, r);
      return;
    }
    if (free.length === 2) {
      const [a, b] = free;
      // «80х10» это вес и повторы, «3х10» подходы и повторы. Смотрим на размер чисел.
      const weight = loaded && !kg && b.join !== 'по' && !sets && (b.join === 'на' || a.v > 12 || (w === null && kg0 > 0 && a.v > 6 && Math.abs(a.v - kg0) < kg0 * 0.5));
      if (weight) { setWeight(a.v); push(want || 1, b.v); return; }
      if (sets) { setWeight(a.v); push(sets, b.v); return; }
      const [s, r] = pair(a.v, b.v, b.join);
      push(s, r);
      return;
    }
    if (free.length === 1) {
      const x = free[0];
      if (sets || want || reps.length) {
        if (!reps.length && !(loaded && w === null && sets && !want && more)) reps.push(x.v);
        else if (loaded && w === null) setWeight(x.v);
        else if (!sets) sets = x.v;
      } else if (loaded && w === null && !out.length) setWeight(x.v);
      else reps.push(x.v);
    }
    if (reps.length) { for (const r of reps) push(sets || want || 1, r); return; }
    if (sets) { if (out.length === 1) { const [x] = out; for (let k = 1; k < sets; k++) out.push({ ...x }); } else want = sets; }
  });
  if (!out.length && (w !== null || want)) push(want || plan, i.sets[0]?.reps ?? i.rx.lo);
  if (!out.length) return undefined;
  const ok = out.length <= LIMIT.sets && out.every((x) => x.reps >= 1 && x.reps <= LIMIT.reps && (x.kg ?? 0) <= LIMIT.kg);
  return ok ? out.map((x) => ({ kg: loaded ? x.kg ?? kg0 : 0, reps: Math.round(x.reps) })) : undefined;
}

const ALL = /(?<![а-я])(?:(?:все|остальн(?:ое|ые)|дальше|другое) (?:(?:сделал[аи]?|делал[аи]?|выполнил[аи]?|было|прошло|упражнения) )?(?:по плану|как в плане|как надо|как написано)|полностью по плану)/g;

export function parseStory(text: string, items: ItemLog[]): Story {
  const today = items.map((i) => i.card);
  const chunks: Chunk[] = [];
  let all = false;
  const t = text.toLowerCase().replaceAll('ё', 'е').replace(/(\d)\s*[xх]\s*(?=\d)/g, '$1 × ')
    // «Всё по плану» вынимаем отдельно: рядом в том же предложении часто сказано, что было иначе.
    .replace(ALL, () => { all = true; return '\n'; });
  // Точка внутри числа не конец предложения.
  for (const part of t.split(/[\n;!?]+|\.(?!\d)/)) {
    if (!part.trim()) continue;
    let cur: Chunk | null = null;
    let skipNext = false, join: Num['join'] = '', reserve = false;
    const list = tokens(part);
    list.forEach((x, k) => {
      if ('num' in x) {
        const nx = list[k + 1];
        const unit = nx && 'word' in nx ? UNIT.find(([re]) => re.test(nx.word))?.[1] ?? null : null;
        if (!cur) { cur = chunk(); chunks.push(cur); }
        if (reserve) { cur.rir = Math.min(5, x.num); reserve = false; } else cur.nums.push({ v: x.num, unit, join: cur.nums.length ? join : '' });
        cur.text += ` ${String(x.num).replace('.', ',')}`;
        join = '';
        return;
      }
      const w = x.word;
      if (w === '×' || w === '*' || w === 'x' || w === 'х') { join = 'x'; return; }
      if (w === 'по') { join = 'по'; if (cur && /^план[ау]?$/.test((list[k + 1] as { word?: string })?.word ?? '')) cur.plan = true; return; }
      if (w === 'на') { if (cur?.nums.length) join = 'на'; return; }
      if (UNIT.some(([re]) => re.test(w))) { if (cur) cur.text += ` ${w}`; return; }
      if (/^запас/.test(w)) { reserve = true; return; }
      const no = w === 'не' && /^(делал|сделал|стал|успел|смог|пошел|пошла|получил)/.test((list[k + 1] as { word?: string })?.word ?? '');
      if (no || /^(пропусти|кроме)/.test(w) || w === 'без') { if (cur && !cur.nums.length && w !== 'без' && w !== 'кроме') cur.skip = true; else skipNext = true; return; }
      if (cur && /^(легк|легче)/.test(w)) { cur.rir = -1; return; }
      if (cur && /^(тяжел|еле|трудн|предел|отказ)/.test(w)) { cur.rir = 0; return; }
      if (cur && /^план[ауе]?$/.test(w)) { cur.plan = true; return; }
      if (TALK.test(w)) return;
      const f = test(w, today, true);
      const other = !f && elsewhere(w);
      if (!f && !other) return;
      if (!cur || cur.nums.length || cur.skip || cur.plan || cur.rir !== undefined) { cur = chunk(); chunks.push(cur); if (skipNext) cur.skip = true; skipNext = false; }
      cur.names.push(w);
      cur.text += `${cur.text ? ' ' : ''}${w}`;
      if (f) cur.tests.push(f); else cur.other++;
    });
  }
  const out = new Map<number, Told>();
  const unknown: string[] = [];
  for (const c of chunks) {
    const scores = today.map((id, n) => c.tests.reduce((s, f) => s + f(id), 0) - (out.has(n) ? 0.5 : 0) - n * 0.001);
    const best = c.tests.length ? scores.indexOf(Math.max(...scores)) : -1;
    const hit = best < 0 ? 0 : c.tests.filter((f) => f(today[best])).length;
    const miss = c.tests.length - hit + c.other;
    const plain = c.text.trim();
    if (best < 0 || !hit || miss > hit || (miss === hit && hit === 1)) { if (c.nums.length || c.skip) unknown.push(plain); continue; }
    const i = items[best];
    const sets = c.skip ? undefined : c.nums.length ? toSets(c.nums, i) : c.plan ? i.sets.map(({ kg, reps }) => ({ kg, reps })) : undefined;
    if (c.nums.length && !sets && !c.skip) { unknown.push(plain); continue; }
    if (!sets && !c.skip && c.rir === undefined) continue;
    const rir = c.rir === -1 ? Math.min(5, i.rx.reserve[1] + 2) : c.rir;
    const old = out.get(best);
    out.set(best, { n: best, ...(c.skip ? { skip: true } : { sets: [...(old?.sets ?? []), ...(sets ?? [])] }), ...(rir !== undefined && { rir }) });
  }
  const list = [...out.values()].map((x) => { if (x.sets && !x.sets.length) { const { sets: _s, ...rest } = x; return rest; } return x; }).sort((a, b) => a.n - b.n);
  return { items: list, unknown, all };
}

/** Записать подходы упражнения разом. Несделанные подходы плана остаются пустыми. */
export function writeSets(i: ItemLog, list: { kg: number; reps: number }[], now: number, rir?: number | null): ItemLog {
  const last = rir === undefined ? i.sets.findLast((x) => x.done)?.rir ?? null : rir;
  const sets: SetLog[] = list.map((x, k) => ({ ...x, done: true, rir: k === list.length - 1 ? last : i.sets[k]?.done ? i.sets[k].rir : null, at: i.sets[k]?.at ?? now }));
  const like = i.sets[0];
  while (sets.length < i.rx.sets) { const from = i.sets[sets.length] ?? like; sets.push({ kg: from.kg, reps: from.reps, done: false, rir: null }); }
  return { ...i, skipped: false, sets };
}
/** Вес ещё не известен: «как в плане» сказать нельзя, его впишет человек. */
export const needsKg = (i: ItemLog) => !!i.loaded && (!!i.calibrate || i.sets.some((x) => !x.done && x.kg <= 0)) && !i.sets.some((x) => x.done);
export const asPlanned = (i: ItemLog, now: number): ItemLog => writeSets(i, i.sets.map(({ kg, reps }) => ({ kg, reps })), now);
export const noAnswer = (i: ItemLog) => !i.skipped && !i.sets.some((x) => x.done);

export function applyStory(items: ItemLog[], s: Story, now: number): ItemLog[] {
  const said = new Map(s.items.map((x) => [x.n, x]));
  return items.map((i, n) => {
    const x = said.get(n);
    if (!x) return s.all && noAnswer(i) && !needsKg(i) ? asPlanned(i, now) : i;
    if (x.skip) return { ...i, skipped: true };
    if (x.sets) return writeSets(i, x.sets, now, x.rir);
    const done = s.all && noAnswer(i) && !needsKg(i) ? asPlanned(i, now) : i;
    const k = done.sets.findLastIndex((q) => q.done);
    return k < 0 ? done : { ...done, sets: done.sets.map((q, m) => (m === k ? { ...q, rir: x.rir ?? q.rir } : q)) };
  });
}
