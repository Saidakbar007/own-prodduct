/** Проверка сфер из копии или памяти телефона. Непонятное поле заменяем пустым, непонятную запись убираем: чужой файл не должен ронять экран. */
import { isCount, isDay, isList, isObj, isText } from '../shape';
import { isCrisis } from '../../content/danger';
import { BUSY } from './ask';
import { MOMENTS, SPHERE_IDS, type Block, type Deep, type Item, type Life, type Moment, type Run, type SphereId, type SpheresState, type Topic } from './types';

const one = <T,>(x: unknown, list: readonly T[]): x is T => list.includes(x as T);
const isId = (x: unknown): x is SphereId => one(x, SPHERE_IDS);
const isMoment = (x: unknown): x is Moment => one(x, MOMENTS);
const isLevel = (x: unknown) => one(x, [0, 1, 2]);
const isShort = (x: unknown): x is string => isText(x) && x.length <= 300;
const okBlock = (b: unknown): b is Block => isObj(b) && isCount(b.day, 6) && isCount(b.from, 1440) && isCount(b.to, 2160) && b.to > b.from && one(b.kind, ['study', 'work']);

function life(x: unknown): Life | null {
  if (!isObj(x) || !isId(x.main)) return null;
  const main = x.main;
  const ride = isObj(x.ride) ? x.ride : {};
  return {
    busy: Array.isArray(x.busy) ? [...new Set(x.busy.filter((b) => BUSY.some((o) => o.v === b)))] : [],
    blocks: Array.isArray(x.blocks) ? x.blocks.filter(okBlock).slice(0, 28) : [],
    ride: { by: one(ride.by, ['none', 'transit', 'passenger', 'drive', 'walk'] as const) ? ride.by : 'none', min: isCount(ride.min, 240) ? ride.min : 0, seat: ride.seat === true },
    home: one(x.home, ['alone', 'parents', 'family', 'dorm'] as const) ? x.home : null,
    quiet: typeof x.quiet === 'boolean' ? x.quiet : null,
    money: one(x.money, ['debt', 'tight', 'left'] as const) ? x.money : null,
    bed: isCount(x.bed, 1439) ? x.bed : 1410,
    up: isCount(x.up, 1439) ? x.up : 420,
    peak: one(x.peak, ['morning', 'day', 'evening'] as const) ? x.peak : null,
    minutes: one(x.minutes, [15, 30, 60] as const) ? x.minutes : 30,
    main,
    more: Array.isArray(x.more) ? [...new Set(x.more.filter(isId))].filter((m) => m !== main).slice(0, 2) : [],
    quits: one(x.quits, ['tired', 'sudden', 'bored', 'forget', 'much'] as const) ? x.quits : null,
  } as Life;
}
const deep = (x: unknown): Deep => (isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k, v]) => isId(k) && isObj(v)).map(([k, v]) => [k, Object.fromEntries(Object.entries(v as object).filter(([q, a]) => (q === 'date' ? isDay(a) : isShort(a) || isList(a, isShort, 20))))])) : {});
const okMark = (m: unknown): m is Run['marks'][number] => isObj(m) && isDay(m.day) && one(m.r, ['done', 'hard', 'time', 'miss', 'off']);
function run(x: unknown): Run[] {
  if (!isObj(x) || !isShort(x.id) || !isId(x.sphere) || !isDay(x.since)) return [];
  const marks = Array.isArray(x.marks) ? x.marks.filter(okMark).slice(-1000) : [];
  return [{ id: x.id, sphere: x.sphere, since: x.since, level: (isLevel(x.level) ? x.level : 0) as Run['level'], marks, from: isCount(x.from, marks.length) ? x.from : marks.length, eased: x.eased === true, avoid: Array.isArray(x.avoid) ? x.avoid.filter(isMoment) : [] }];
}
export const okItem = (i: unknown): i is Item => isObj(i) && isShort(i.id) && isId(i.sphere) && isLevel(i.level) && isCount(i.min, 240) && isCount(i.day, 6) && (i.at === null || isCount(i.at, 2880)) && isMoment(i.moment);

const okTopic = (t: unknown): t is Topic => isObj(t) && isCount(t.id, 1e6) && isText(t.t) && t.t.length > 0 && t.t.length <= 120 && isCount(t.box, 10) && isDay(t.due) && isList(t.seen, (x): x is Topic['seen'][number] => isObj(x) && isDay(x.day) && one(x.r, ['yes', 'part', 'no']), 30);
const okWord = (w: unknown): w is SpheresState['words'][number] => isObj(w) && isDay(w.day) && isShort(w.t) && (w.r === null || one(w.r, ['yes', 'part', 'no']));
const okNight = (n: unknown): n is SpheresState['nights'][number] => isObj(n) && isDay(n.day) && isCount(n.sleep, 24) && isCount(n.energy, 5);
const okGauge = (g: unknown): g is SpheresState['gauges'][number] => isObj(g) && isId(g.sphere) && isShort(g.id) && isDay(g.day) && (g.v === null || (typeof g.v === 'number' && Number.isFinite(g.v) && g.v >= 0 && g.v <= 1e9));
export function parseSpheres(x: unknown): SpheresState | null {
  if (!isObj(x) || !isDay(x.start)) return null;
  const l = life(x.life);
  if (!l) return null;
  const runs = (Array.isArray(x.runs) ? x.runs.flatMap(run) : []).filter((r, i, all) => all.findIndex((q) => q.id === r.id) === i).slice(0, 12);
  const t = isObj(x.today) && isDay(x.today.day) && isList(x.today.items, okItem, 12) ? x.today : null;
  const c = t && isObj(t.council) ? t.council : null;
  return {
    life: l, deep: deep(x.deep), start: x.start, runs, off: Array.isArray(x.off) ? x.off.filter(isShort).slice(0, 500) : [], asked: isDay(x.asked) ? x.asked : null,
    topics: (Array.isArray(x.topics) ? x.topics.filter(okTopic) : []).filter((q, i, all) => all.findIndex((y) => y.id === q.id) === i).slice(0, 300),
    words: Array.isArray(x.words) ? x.words.filter(okWord).filter((w) => !isCrisis(w.t)).slice(-60) : [],
    nights: Array.isArray(x.nights) ? x.nights.filter(okNight).slice(-28) : [],
    gauges: Array.isArray(x.gauges) ? x.gauges.filter(okGauge).slice(-200) : [],
    today: t && {
      day: t.day as string, items: t.items as Item[], left: isCount(t.left, 600) ? t.left : null, ...(isCount(t.train, 600) && t.train > 0 && { train: t.train }), news: isList(t.news, isShort, 20) ? t.news : [],
      council: c && isCount(c.sleep, 24) && isCount(c.energy, 5) && isCount(c.minutes, 600)
        ? { sleep: c.sleep, energy: c.energy, minutes: c.minutes, trainMin: isCount(c.trainMin, 600) ? c.trainMin : null, said: isList(c.said, (q): q is { who: SphereId | 'body'; text: string } => isObj(q) && (isId(q.who) || q.who === 'body') && isShort(q.text), 6) ? c.said : [] } : null,
    },
  };
}
