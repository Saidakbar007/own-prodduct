/** Как ответы становятся планом. Чистые функции: одинаковые ответы дают одинаковый план, без сети и случайности. */
import { addDays, daysBetween, weekday } from '../dates';
import { dayKey } from '../practices';
import { FACTS, daysLeft, examOver, facts } from './ask';
import type { Item, Level, Life, Mark, Method, Moment, Packs, Run, SphereId, SphereProgram, SpheresState, Today } from './types';
import { DIRECT, DRILL, EVE, FULL, MAX_DAY, PROGRAM_WEEKS, SHARE, TIRED_MIN, W } from './weights';
import { clock, floating, freeByDay, overlaps, roomsOf, type Room, type Train } from './week';

/** Что движку нужно знать кроме анкеты сфер. */
export interface Ctx { packs: Packs; age: number; train: Train | null }

export const noon = (d: string) => new Date(`${d}T12:00`).getTime();
export const plusDays = (d: string, n: number) => dayKey(addDays(noon(d), n));
export const method = (packs: Packs, r: { id: string; sphere: SphereId }): Method | undefined => packs[r.sphere]?.methods.find((m) => m.id === r.id);
export const spheresOf = (s: Pick<SpheresState, 'life'>, packs: Packs) => [s.life.main, ...s.life.more].filter((x) => packs[x]);
/** Минут в день на сферы: доля от обещанного, а не всё. */
export const budget = (l: Life) => Math.floor(l.minutes * SHARE);
/** Неделя программы с нуля: 0 запуск, 1 закрепление, 2 сложнее, 3 проверка. */
export const weekNo = (s: SpheresState, today: string) => Math.max(0, Math.floor(daysBetween(noon(s.start), noon(today)) / 7));

const factsOf = (s: SpheresState, c: Ctx, today: string) => facts(s.life, s.deep, today, c.age < 18);

/** Условия дома. */
const okNeeds = (m: Method, l: Life) => !(m.needs.includes('quiet') && l.quiet === false) && !(m.needs.includes('partner') && l.home === 'alone' && !l.busy.some((b) => b === 'school' || b === 'uni'));
/** Нужно ли сидеть или писать: в дороге стоя такое не поставить. */
const fitsMoment = (m: Method, moment: Moment, l: Life) => !(moment === 'ride' && ((m.needs.includes('seat') && !l.ride.seat) || m.needs.includes('desk') || m.needs.includes('quiet'))) && !(moment === 'walk' && (m.needs.includes('seat') || m.needs.includes('desk')));

export function allowed(m: Method, s: SpheresState, c: Ctx, f: Set<string>): boolean {
  return c.age >= m.min_age && !s.off.includes(m.id) && !m.not_for.some((x) => f.has(x)) && (!m.only.length || m.only.some((x) => f.has(x))) && okNeeds(m, s.life) && m.levels[0].min <= budget(s.life);
}
export function program(c: Ctx, id: SphereId, f: Set<string>): SphereProgram | undefined {
  const list = (c.packs[id]?.programs ?? []).filter((p) => f.has(`${id}.goal:${p.goal}`) && (!p.only.length || p.only.some((x) => f.has(x))));
  const score = (p: SphereProgram) => p.boost.filter((x) => f.has(x)).length;
  return list.reduce<SphereProgram | undefined>((best, p) => (!best || score(p) > score(best) ? p : best), undefined);
}
export const programOf = (s: SpheresState, c: Ctx, id: SphereId, today: string) => program(c, id, factsOf(s, c, today));

/** Чем метод отвечает на причину срывов. */
function answersQuit(m: Method, l: Life): boolean {
  switch (l.quits) {
    case 'tired': return m.levels[0].min <= TIRED_MIN;
    case 'sudden': return m.moments.length > 2;
    case 'bored': return !!m.tool || m.needs.includes('partner');
    case 'forget': return m.moments.some((x) => x === 'ride' || x === 'walk' || x === 'wake' || x === 'bed');
    case 'much': return m.days <= 3;
    default: return false;
  }
}
/** Первый момент метода, под который у человека есть место. */
const isEvent = (m: Method) => m.moments[0] === 'event';
const bestMoment = (m: Method, l: Life, rooms: Room[], avoid: Moment[] = []) => m.moments.filter((x) => !avoid.includes(x) && fitsMoment(m, x, l)).find((x) => rooms.some((r) => r.moment === x && r.to - r.from >= m.levels[0].min));

export function score(m: Method, s: SpheresState, p: SphereProgram | undefined, f: Set<string>, rooms: Room[]): number {
  const place = p ? p.methods.indexOf(m.id) : -1;
  const moment = floating(s.life) ? undefined : bestMoment(m, s.life, rooms);
  return (place >= 0 ? W.program - place * W.programStep : 0)
    + Math.min(W.boostMax, m.boost.filter((x) => f.has(x)).length) * W.boost
    + W.stage[m.stage] + (W.evidence[m.evidence_level] ?? 0)
    + (DIRECT.has(m.boost[0]) && f.has(m.boost[0]) ? W.direct : 0)
    + (answersQuit(m, s.life) ? W.quits : 0)
    + (moment === 'ride' || moment === 'walk' ? W.ride : moment === 'gap' ? W.gap : 0)
    + (m.levels[1].min >= 20 && s.life.peak && m.moments.includes('free') ? W.peak : 0);
}
/** Подходящие методы сферы, лучший первым. Место в неделе проверено. */
export function ranked(s: SpheresState, c: Ctx, id: SphereId, today: string): Method[] {
  if (id === 'study' && examOver(s, today)) return [];
  const f = factsOf(s, c, today);
  const goal = [...f].find((x) => x.startsWith(`${id}.goal:`))?.split(':')[1];
  const p = program(c, id, f);
  const rooms = roomsOf(s.life, c.train);
  const list = (c.packs[id]?.methods ?? []).filter((m) => (!goal || m.goals.includes(goal)) && allowed(m, s, c, f) && (isEvent(m) || floating(s.life) || bestMoment(m, s.life, rooms)));
  const n = new Map(list.map((m) => [m.id, score(m, s, p, f, rooms)]));
  return list.sort((a, b) => n.get(b.id)! - n.get(a.id)! || (a.id < b.id ? -1 : 1));
}

/** Почему этот метод: одна фраза из настоящих причин. Нет причин: говорим про цель. */
export function because(m: Method, s: SpheresState, c: Ctx, today: string, moment?: Moment): string {
  const f = factsOf(s, c, today);
  const say: string[] = [];
  if ((moment === 'ride' || moment === 'walk') && s.life.ride.min) say.push(moment === 'ride' ? `едешь ${s.life.ride.min} минут` : `идёшь ${s.life.ride.min} минут`);
  if (moment === 'gap') say.push('есть окно между делами');
  // Сначала ответы про саму сферу. «Живёшь с родителями» одно ничего не объясняет, поэтому только вторым.
  const rank = (x: string) => (x.startsWith(`${m.sphere}.`) ? 0 : x.startsWith('home:') ? 2 : 1);
  for (const x of [...m.boost].sort((a, b) => rank(a) - rank(b))) if ((say.length || rank(x) < 2) && f.has(x) && FACTS.get(x) && !(say.length && x.startsWith('ride:'))) say.push(FACTS.get(x)!);
  if (!say.length && s.life.quits && answersQuit(m, s.life)) say.push(FACTS.get(`quits:${s.life.quits}`)!);
  if (!say.length) return 'Подходит к твоей цели и свободному времени.';
  const two = [...new Set(say)].slice(0, 2);
  return `Потому что ${two.join(two.some((x) => x.includes(' и ')) ? ', а ещё ' : ' и ')}.`;
}

/** Сколько методов должно идти на этой неделе: два сразу, потом не больше одного нового. Последняя неделя без новых. */
export function wanted(l: Life, week: number): number {
  const first = l.quits === 'much' ? 1 : 2;
  return Math.min(first + Math.min(week, PROGRAM_WEEKS - 2), 5);
}
/** Дела раз в неделю занимают мало: их берём больше, чтобы неделя не была пустой. Обещали одно дело: не добавляем. */
export const most = (l: Life, week: number) => wanted(l, week) + (l.quits === 'much' ? 0 : FULL[l.minutes].extra);
/** Чья очередь на следующий метод. Главная сфера получает первые два места. */
function turn(s: SpheresState, c: Ctx, n: number): SphereId[] {
  const [main, ...more] = spheresOf(s, c.packs);
  if (!main) return [];
  const order = [main, main, ...more, main, ...more];
  return [order[n % order.length], main, ...more];
}
/** Уставшему начинаем с малого. Но если экзамен в этом месяце, учёба сразу обычной длины: растить её некогда. */
function startLevel(m: Method, s: SpheresState, day: string): Level {
  const l = s.life, exam = m.sphere === 'study' ? daysLeft(s.deep, day) : null;
  if (m.levels[1].min > budget(l) || l.minutes === 15 || l.quits === 'much') return 0;
  return l.quits === 'tired' && !(exam !== null && exam <= 31) ? 0 : 1;
}
const fresh = (m: Method, s: SpheresState, day: string): Run => ({ id: m.id, sphere: m.sphere, since: day, level: startLevel(m, s, day), marks: [], from: 0, eased: false, avoid: [] });

/** Неделя уже полна: методу не достанется ни дня, а в плане он бы числился. */
const placed = (s: SpheresState, c: Ctx, m: Method, runs: Run[], today: string) => isEvent(m) || placeWeek({ ...s, runs: [...runs, fresh(m, s, today)] }, c, today).some((i) => i.id === m.id);
/** Врач и просрочка не ждут очереди: такой метод встаёт первым сразу, в любой из выбранных сфер. */
const URGENT = ['calm.signs:yes', 'money.debts:late', 'character.habit:drink', 'character.habit:bets'];
/** Шаги к врачу и близким: после неудачи делаем короче, но сами не убираем и «не твоё» не пишем. */
const HELP = new Set(['calm.signs:yes', 'character.habit:drink', 'character.habit:bets', 'character.habit:smoke']);
/** Врач, просрочка, зависимость: такое дело «Совет» не убирает. */
export const isUrgent = (m: Method) => m.only.length > 0 && !isEvent(m) && m.only.every((x) => URGENT.includes(x));
const isHelp = (m: Method) => m.only.length > 0 && m.only.every((x) => HELP.has(x));
function urgent(s: SpheresState, c: Ctx, today: string): Run[] {
  const f = factsOf(s, c, today);
  const list = URGENT.flatMap((x) => (f.has(x) ? spheresOf(s, c.packs).flatMap((id) => c.packs[id]!.methods.filter((m) => isUrgent(m) && m.only.includes(x)).slice(0, 1)) : []));
  // По одному за раз: два срочных дела в первый день это уже много.
  if (list.some((m) => s.runs.some((r) => r.id === m.id))) return [];
  return list.filter((m) => allowed(m, s, c, f)).slice(0, 1).map((m) => fresh(m, s, today));
}
/** Дней до экзамена, если он на этой неделе и учёба выбрана. */
const examIn = (s: SpheresState, day: string) => { const n = [s.life.main, ...s.life.more].includes('study') ? daysLeft(s.deep, day) : null; return n !== null && n <= 7 ? n : null; };
/** Дело на каждый день до экзамена. */
const drillOf = (s: SpheresState) => s.runs.find((r) => DRILL.includes(r.id));
/** Экзамен на этой неделе: без повторения на каждый день и вечера накануне план не собираем. */
function exam(s: SpheresState, c: Ctx, today: string): SpheresState {
  const n = examIn(s, today);
  if (!n) return s;
  const f = factsOf(s, c, today), all = c.packs.study?.methods ?? [];
  const need = (list: Method[]) => list.filter((m) => allowed(m, s, c, f) && placed(s, c, m, [], today)).slice(0, 1);
  const add = [...(drillOf(s) ? [] : need(ranked(s, c, 'study', today).filter((m) => DRILL.includes(m.id)))), ...(n > 1 || s.runs.some((r) => r.id === EVE) ? [] : need(all.filter((m) => m.id === EVE)))].map((m) => fresh(m, s, today));
  if (!add.length) return s;
  // Место занимают вместо последних, но не вместо самого срочного и не вместо самого повторения.
  const keep = [...s.runs];
  while (keep.length + add.length > most(s.life, weekNo(s, today))) { const i = keep.findLastIndex((r, n) => { const m = method(c.packs, r); return !(n === 0 && m && isUrgent(m)) && !DRILL.includes(r.id); }); if (i < 0) break; keep.splice(i, 1); }
  return { ...s, runs: [...add, ...keep] };
}
/** Набирает недостающие методы. */
export function fill(s: SpheresState, c: Ctx, today: string): SpheresState {
  const first = urgent(s, c, today);
  // Мест больше не становится: срочное занимает место последнего.
  const limit = wanted(s.life, weekNo(s, today)), top = most(s.life, weekNo(s, today));
  let out: SpheresState = first.length ? { ...s, runs: [...first, ...s.runs.slice(0, Math.max(limit, Math.min(s.runs.length, top)) - 1)] } : s;
  out = exam(out, c, today);
  // Главная сфера вернулась после экзамена, а места заняли другие: они уступают ей два. Подготовку на неделе экзамена не трогаем.
  if (!examIn(out, today) && out.runs.length >= limit && !out.runs.some((r) => r.sphere === s.life.main)) {
    const keep = out.runs.filter((r, n) => n < limit - 2 || isUrgent(method(c.packs, r)!));
    if (keep.length < out.runs.length && ranked(out, c, s.life.main, today).some((m) => !isEvent(m) && placed(out, c, m, keep, today))) out = { ...out, runs: keep };
  }
  for (let guard = 0; guard < 12; guard++) {
    // Обычные места заняты, а дел за неделю мало: добираем из главной сферы дела на определённый час.
    // Другая выбранная сфера, до которой дошла очередь, при этом не ждёт.
    const extra = out.runs.length >= limit, full = extra && placeWeek(out, c, today).length >= FULL[s.life.minutes].deeds;
    const waiting = extra ? [...new Set(Array.from({ length: limit }, (_, n) => turn(out, c, n)[0]))].filter((id) => id !== s.life.main && !out.runs.some((r) => r.sphere === id)) : [];
    if (extra && (out.runs.length >= top || (full && !waiting.length))) break;
    const have = new Set(out.runs.map((r) => r.id));
    // Дела «если случится» не заменяют дел на каждый день: их всегда меньше.
    const events = out.runs.filter((r) => { const m = method(c.packs, r); return m && isEvent(m); }).length, timed = out.runs.length - events;
    const next = (extra ? [...waiting, ...(full ? [] : examOver(s, today) ? s.life.more : [s.life.main])] : turn(out, c, out.runs.length)).map((id) => ranked(out, c, id, today).find((m) => !have.has(m.id) && (!isEvent(m) || (!extra && events < timed)) && !m.conflicts.some((x) => have.has(x)) && !out.runs.some((r) => method(c.packs, r)?.conflicts.includes(m.id)) && placed(out, c, m, out.runs, today))).find((m) => !!m);
    if (!next) {
      // Перепробовали всё: даём прежним методам второй шанс, иначе план останется пустым.
      if (timed || !out.off.length) break;
      out = { ...out, off: [] };
      continue;
    }
    out = { ...out, runs: [...out.runs, fresh(next, s, today)] };
  }
  return out;
}

const step = 5, FIRST = 100;
/** Раскладывает методы по неделе: сначала дорога и окна, не больше трёх дел и доли обещанных минут в день. */
export function placeWeek(s: SpheresState, c: Ctx, day = s.today?.day ?? s.start): Item[] {
  const l = s.life;
  const rooms = roomsOf(l, c.train);
  const items: Item[] = [];
  const cap = budget(l);
  const loose = floating(l);
  const start = weekday(noon(s.start));
  const load = (d: number) => items.filter((i) => i.day === d);
  const trains = (d: number) => (c.train?.days.includes(d) ? 1 : 0);
  const over = examOver(s, day), drill = examIn(s, day) !== null ? drillOf(s) : undefined;
  for (const r of drill ? [drill, ...s.runs.filter((x) => x !== drill)] : s.runs) {
    const m = method(c.packs, r);
    if (!m || isEvent(m) || (over && m.sphere === 'study')) continue;
    const times = r === drill ? 7 : m.days;
    const moments = m.moments.filter((x) => !r.avoid.includes(x) && fitsMoment(m, x, l));
    const used: number[] = [];
    const spot = (d: number): Item | null => {
      if (load(d).length >= MAX_DAY - trains(d)) return null;
      const left = cap - load(d).reduce((n, i) => n + i.min, 0);
      for (let level = r.level; level >= 0; level--) {
        const { min } = m.levels[level];
        if (min > left) continue;
        if (loose) return { id: m.id, sphere: m.sphere, level: level as Level, min, day: d, at: null, moment: moments.find((x) => x === 'wake' || x === 'bed') ?? 'after' };
        for (const moment of moments) for (const room of rooms) {
          if (room.day !== d || room.moment !== moment) continue;
          const start = moment === 'ride' || moment === 'walk' ? room.from : Math.ceil(room.from / step) * step;
          for (let at = start; at + min <= room.to; at += step) {
            if (!items.some((i) => i.at !== null && overlaps({ from: i.day * 1440 + i.at, to: i.day * 1440 + i.at + i.min }, { from: d * 1440 + at, to: d * 1440 + at + min }))) return { id: m.id, sphere: m.sphere, level: level as Level, min, day: d, at, moment };
          }
        }
      }
      return null;
    };
    // День старта не бывает пустым: первый метод, которому там есть место, начинается с него.
    const open = !trains(start) && !load(start).length;
    for (let n = 0; n < times; n++) {
      let best: Item | null = null, top = -Infinity;
      for (let d = 0; d < 7; d++) {
        if (used.includes(d)) continue;
        const x = spot(d);
        if (!x) continue;
        const gap = used.length ? Math.min(...used.map((u) => Math.min(Math.abs(u - d), 7 - Math.abs(u - d)))) : 3;
        const v = gap * 2 - load(d).length * 3 - trains(d) - moments.indexOf(x.moment) * 2 + x.level + (open && !used.length && d === start ? FIRST : 0);
        if (v > top) { top = v; best = x; }
      }
      if (!best) break;
      items.push(best);
      used.push(best.day);
    }
  }
  return items.sort((a, b) => a.day - b.day || (a.at ?? 0) - (b.at ?? 0));
}
/** Настоящие числа для экрана недели: сколько минут из обещанных нашлось и сколько займём. */
export function found(s: SpheresState, c: Ctx, items: Item[]): { free: number; used: number } {
  const byDay = floating(s.life) ? Array(7).fill(s.life.minutes) as number[] : freeByDay(s.life, c.train);
  return { free: byDay.reduce((n, x) => n + Math.min(x, s.life.minutes), 0), used: items.reduce((n, i) => n + i.min, 0) };
}

const since = (r: Run) => r.marks.slice(r.from).filter((x) => x.r !== 'off');
const tail = (r: Run, n: number, ok: (m: Mark) => boolean) => { const x = since(r).slice(-n); return x.length === n && x.every((m) => ok(m.r)); };
/** Три раза получилось: предлагаем сложнее. Решает человек. Уровень должен помещаться в обещанное время. */
export function canHarder(s: SpheresState, c: Ctx, r: Run): boolean {
  const m = method(c.packs, r);
  return !!m && r.level < 2 && m.levels[r.level + 1].min <= budget(s.life) && tail(r, 3, (x) => x === 'done');
}
const patch = (s: SpheresState, id: string, p: Partial<Run>): SpheresState => ({ ...s, runs: s.runs.map((r) => (r.id === id ? { ...r, ...p } : r)) });
export function setLevel(s: SpheresState, id: string, up: boolean): SpheresState {
  const r = s.runs.find((x) => x.id === id);
  return r ? patch(s, id, { level: (up ? Math.min(2, r.level + 1) : r.level) as Level, from: r.marks.length, eased: up ? false : r.eased }) : s;
}
/** Меняет метод на следующий подходящий из той же сферы. Нечем заменить: просто убираем. */
export function swap(s: SpheresState, c: Ctx, id: string, today: string): [SpheresState, Method | undefined] {
  const old = s.runs.find((r) => r.id === id);
  if (!old) return [s, undefined];
  const gone = method(c.packs, old), wasEvent = !!gone && isEvent(gone);
  const out = { ...s, off: [...s.off, id], runs: s.runs.filter((r) => r.id !== id) };
  const have = new Set(out.runs.map((r) => r.id));
  const next = ranked(out, c, old.sphere, today).find((m) => !have.has(m.id) && isEvent(m) === wasEvent && !m.conflicts.some((x) => have.has(x)) && placed(out, c, m, out.runs, today));
  if (!next) return [out, undefined];
  const runs = [...s.runs];
  runs[runs.indexOf(old)] = fresh(next, s, today);
  return [{ ...out, runs }, next];
}
/** Реакция на отметку. Нет времени и не вышло это разное: времени нет, ищем другой момент; не вышло, делаем легче. */
function react(s: SpheresState, c: Ctx, id: string, today: string): [SpheresState, string?] {
  const r = s.runs.find((x) => x.id === id);
  const m = r && method(c.packs, r);
  if (!r || !m) return [s];
  if (isHelp(m)) return tail(r, 2, (x) => x === 'time' || x === 'hard' || x === 'miss') ? [patch(s, id, { level: 0, from: r.marks.length }), `«${m.title}»: не вышло, так бывает. Шаг оставили${r.level ? ' и сделали короче' : ''}. Можно попросить близкого помочь.`] : [s];
  if (tail(r, 2, (x) => x === 'time')) {
    const now = placeWeek(s, c).find((i) => i.id === id)?.moment;
    const avoid = now && m.moments.length > r.avoid.length + 1 ? [...r.avoid, now] : r.avoid;
    if (avoid === r.avoid && r.level === 0) { const [out, next] = swap(s, c, id, today); return [out, next ? `Для «${m.title}» не находится времени. Вместо него «${next.title}».` : `Для «${m.title}» не находится времени. Убрали его.`]; }
    return [patch(s, id, { avoid, level: 0, from: r.marks.length }), avoid === r.avoid ? `«${m.title}»: времени не хватало, сделали короче.` : `«${m.title}»: времени не хватало, переставили на другой момент и сделали короче.`];
  }
  const bad = (x: Mark) => x === 'hard' || x === 'miss';
  if (r.eased ? tail(r, 1, bad) : tail(r, 2, bad)) {
    if (r.level > 0 && !r.eased) return [patch(s, id, { level: (r.level - 1) as Level, from: r.marks.length, eased: true }), `«${m.title}»: два раза не вышло, сделали легче.`];
    const [out, next] = swap(s, c, id, today);
    return [out, next ? `«${m.title}» пока не твоё. Вместо него «${next.title}».` : `«${m.title}» убрали: пока не твоё.`];
  }
  if (r.eased && tail(r, 3, (x) => x === 'done')) return [patch(s, id, { eased: false })];
  return [s];
}

/** Цель сферы поменяли: дела прежней цели уходят. Экзамен позади: место его дел занимают другие сферы. */
const forGoal = (m: Method, f: Set<string>) => isUrgent(m) || m.goals.some((g) => f.has(`${m.sphere}.goal:${g}`)) || ![...f].some((x) => x.startsWith(`${m.sphere}.goal:`));

/** Открыли приложение: закрываем прошлый день, добавляем метод новой недели и собираем сегодня. */
export function open(s: SpheresState, c: Ctx, today: string): SpheresState {
  if (s.today && s.today.day >= today && s.today.day <= plusDays(today, 1)) return s;
  let out = s;
  const news: string[] = [];
  const past = s.today && s.today.day < today ? s.today : null;
  for (const i of past?.items ?? []) {
    const r = out.runs.find((x) => x.id === i.id);
    if (!r || r.marks.some((x) => x.day === past!.day)) continue;
    const [next, say] = react(patch(out, i.id, { marks: [...r.marks, { day: past!.day, r: 'miss' }] }), c, i.id, today);
    out = next;
    if (say) news.push(say);
  }
  // Метод могли убрать в новой версии или он больше не подходит по возрасту и ответам.
  const f = factsOf(out, c, today);
  out = { ...out, runs: out.runs.filter((r) => { const m = method(c.packs, r); return m && allowed(m, out, c, f) && forGoal(m, f) && !(m.sphere === 'study' && examOver(out, today)); }) };
  const before = out.runs.length;
  out = fill(out, c, today);
  if (past) for (const r of out.runs.slice(before)) news.push(`Новое на этой неделе: «${method(c.packs, r)!.title}».`);
  return { ...out, today: { ...plain(out, c, today), news } };
}
/** День по неделе, без утренних ответов. */
export function plain(s: SpheresState, c: Ctx, today: string): Today {
  const d = weekday(noon(today));
  let items = placeWeek(s, c, today).filter((i) => i.day === d);
  // Завтра экзамен: вечер накануне первым, потом повторение, остальное, если есть место.
  const eve = examIn(s, today) === 1 ? s.runs.find((r) => r.id === EVE) : undefined, last = eve && method(c.packs, eve);
  if (last) {
    const max = MAX_DAY - (c.train?.days.includes(d) ? 1 : 0), rest = [...items].sort((a, b) => Number(DRILL.includes(b.id)) - Number(DRILL.includes(a.id)));
    items = [{ ...small(last, d), moment: 'evening' }];
    for (const i of rest) {
      const m = method(c.packs, i)!, left = budget(s.life) - items.reduce((n, x) => n + x.min, 0);
      const level = ([i.level, 0] as Level[]).find((l) => m.levels[l].min <= left);
      if (level !== undefined && items.length < max) items.push({ ...i, level, min: m.levels[level].min });
    }
  }
  // Начал в занятый день или экзамен на носу: ставим самое короткое дело без часа, иначе день пустой.
  const drill = examIn(s, today) ? drillOf(s) : undefined;
  if (!items.length && (today === s.start || drill) && !c.train?.days.includes(d)) {
    const [r] = drill ? [drill] : s.runs.filter((x) => { const m = method(c.packs, x); return m && !isEvent(m); }).sort((a, b) => method(c.packs, a)!.levels[0].min - method(c.packs, b)!.levels[0].min);
    if (r) items.push(small(method(c.packs, r)!, d));
  }
  return { day: today, items, council: null, left: null, news: [] };
}
const small = (m: Method, day: number): Item => ({ id: m.id, sphere: m.sphere, level: 0, min: m.levels[0].min, day, at: null, moment: 'free' });

/** Какой день сейчас у плана. Дело на 00:15 ещё вчерашнее: пока его можно успеть, день не закрываем и пропуск не пишем. */
export function dayNow(s: SpheresState | null, now: number): string {
  const day = dayKey(now), t = s?.today;
  if (!s || !t || t.day !== plusDays(day, -1)) return day;
  const minute = new Date(now).getHours() * 60 + new Date(now).getMinutes() + 1440;
  return t.items.some((i) => i.at !== null && i.at + i.min > 1440 && !markOf(s, i.id, t.day) && i.at + i.min + LATE > minute) ? t.day : day;
}
/** Столько минут после срока дело ещё можно успеть. */
export const LATE = 45;

/** Какой экран помощи нужен до плана. */
export function helpOf(s: Pick<SpheresState, 'life' | 'deep'>, today: string, minor: boolean): 'habit' | 'debt' | null {
  const f = facts(s.life, s.deep, today, minor);
  return f.has('character.habit:drink') || f.has('character.habit:bets') ? 'habit' : f.has('money.debts:late') ? 'debt' : null;
}
/** Ответили на вопрос среди дня: неподходящее уходит сразу, срочное встаёт на сегодня. Сделанное остаётся. */
export function replan(s: SpheresState, c: Ctx, today: string): SpheresState {
  const f = factsOf(s, c, today);
  const out = fill({ ...s, runs: s.runs.filter((r) => { const m = method(c.packs, r); return m && allowed(m, s, c, f) && forGoal(m, f) && !(m.sphere === 'study' && examOver(s, today)); }) }, c, today);
  const fresh = out.runs.filter((r) => !s.runs.some((x) => x.id === r.id));
  if (!s.today || s.today.left !== null || (!fresh.length && out.runs.length === s.runs.length)) return out;
  const done = s.today.items.filter((i) => markOf(s, i.id, today));
  const d = weekday(noon(today));
  let todo = plain(out, c, today).items.filter((i) => !markOf(out, i.id, today));
  // Первым одно, самое срочное.
  const now = fresh.map((r) => method(c.packs, r)!).find(isUrgent);
  if (now) todo = [todo.find((i) => i.id === now.id) ?? small(now, d), ...todo.filter((i) => i.id !== now.id)];
  const max = MAX_DAY - (c.train?.days.includes(d) ? 1 : 0), items = [...done];
  for (const i of todo) if (items.length < max && items.reduce((n, x) => n + x.min, i.min) <= budget(s.life)) items.push(i);
  return { ...out, today: { ...s.today, items: items.sort((a, b) => (a.at ?? 0) - (b.at ?? 0)), council: null } };
}

/** Дела на случай: показываем отдельно, пропуском они не бывают. */
export const events = (s: SpheresState, c: Ctx) => s.runs.filter((r) => { const m = method(c.packs, r); return m && isEvent(m); });
export const markOf = (s: SpheresState, id: string, day: string) => s.runs.find((r) => r.id === id)?.marks.find((m) => m.day === day)?.r;
/** Отметка за сегодня. Повторная заменяет прежнюю, null снимает. План меняется со следующего дня, сегодняшний список остаётся. */
export function mark(s: SpheresState, id: string, day: string, r: Mark | null): SpheresState {
  const run = s.runs.find((x) => x.id === id);
  if (!run) return s;
  const marks = run.marks.filter((m) => m.day !== day);
  // На эту отметку план уже ответил: замена её не должна сработать второй раз.
  const heard = !!r && run.from === run.marks.length && marks.length < run.marks.length;
  return patch(s, id, { marks: r ? [...marks, { day, r }] : marks, from: heard ? run.from : Math.min(run.from, marks.length) });
}
/** Тренажёр пройден: дела дня, которые на нём держатся, сделаны. */
export const markTool = (s: SpheresState, c: Ctx, day: string, tool: string): SpheresState => (s.today?.items ?? []).filter((i) => method(c.packs, i)?.tool === tool).reduce((z, i) => mark(z, i.id, day, 'done'), s);
/** Отметка «не вышло» или «нет времени» вместе с тем, что из-за неё поменяется. */
export function fail(s: SpheresState, c: Ctx, id: string, day: string, r: 'hard' | 'time'): [SpheresState, string?] {
  // Второй ответ за день меняет запись, а не план: иначе одно неудачное утро сошло бы за два.
  const was = markOf(s, id, day);
  if (was === 'hard' || was === 'time') return [mark(s, id, day, r), 'Сегодня уже отметили. План поменяем, если не выйдет и в следующий раз.'];
  const [out, say] = react(mark(s, id, day, r), c, id, day);
  return [say && out.today ? { ...out, today: { ...out.today, items: out.today.items.filter((i) => i.id !== id || out.runs.some((x) => x.id === id)) } } : out, say];
}
/** Меняем метод сразу и ставим новый на сегодня, если он поместится. */
export function replace(s: SpheresState, c: Ctx, id: string, day: string): [SpheresState, string] {
  const [out, next] = swap(s, c, id, day);
  const was = s.today?.items.find((i) => i.id === id);
  const items = (s.today?.items ?? []).flatMap((i) => (i.id !== id ? [i] : next && was && next.levels[0].min <= was.min ? [{ ...i, id: next.id, level: 0 as Level, min: next.levels[0].min }] : []));
  return [{ ...out, today: s.today && { ...s.today, items } }, next ? `Поменяли на «${next.title}».` : 'Убрали. Другого подходящего пока нет.'];
}

const RIDE: Record<string, string> = { transit: 'В дороге', passenger: 'В машине, не за рулём', walk: 'По пути пешком' };
/** Когда делать, словами. Время пишем, только если оно известно. */
export function whenText(i: Pick<Item, 'at' | 'moment'>, l: Life): string {
  const t = i.at === null ? '' : `${clock(i.at)}, `;
  const name: Record<Moment, string> = { ride: RIDE[l.ride.by] ?? 'В дороге', walk: 'По пути пешком', wake: 'После подъёма', gap: 'Окно между делами', after: 'После дел', free: 'Свободное время', evening: 'Вечером', bed: 'Перед сном', weekend: 'Выходной', event: 'Если случится' };
  if (l.busy.includes('shifts') && i.moment === 'after') return `${t}после смены`.replace(/^п/, 'П');
  return t ? t + name[i.moment].toLowerCase() : name[i.moment];
}
