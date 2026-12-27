import { card as findCard } from '../content/kb';
import { hasKg, LEVEL_START, META, RELATED, type Meta } from '../content/exerciseMeta';
import { daysBetween } from './dates';
import { estimateMax, isMinor } from './levels';
import { BAR_KG } from './plates';
import { program, rxFor, type Program } from './programs';
import type { ItemLog, Lift, Plan, Profile, Rx, SessionKind, SetLog, Workout } from './types';

/** Через сколько дней перерыва предлагаем короткую тренировку и возврат на первую неделю. */
export const SHORT_AFTER = 7;
export const RESTART_AFTER = 28;

export interface Position { done: number; total: number; week: number; day: number; finished: boolean }

export const runWorkouts = (plan: Plan, all: Workout[]) => all.filter((w) => w.runId === plan.runId);

export function position(plan: Plan, all: Workout[]): Position {
  const p = program(plan.programId);
  const done = runWorkouts(plan, all).length;
  const perWeek = plan.days.length;
  const base = plan.weekBase + (plan.shift ?? 0);
  const total = base + p.weeks * perWeek;
  const inBlock = done - base;
  return {
    done,
    total,
    week: Math.min(p.weeks, Math.floor(inBlock / perWeek) + 1),
    day: (done - plan.weekBase) % p.days.length,
    finished: done >= total,
  };
}

/** Новые дни недели. Если их стало больше или меньше, сделанные недели остаются, пересчитываем только оставшиеся. */
export function withDays(plan: Plan, days: number[], all: Workout[]): Plan {
  const next = { ...plan, days: [...days].sort() };
  if (days.length === plan.days.length) return next;
  const { done } = position(plan, all);
  const weeks = Math.min(program(plan.programId).weeks, Math.floor((done - plan.weekBase - (plan.shift ?? 0)) / plan.days.length));
  return { ...next, shift: done - weeks * days.length - plan.weekBase };
}

/** День тренировки: начал до полуночи, значит, она за тот день. */
export const dayOf = (w: Workout) => w.startedAt || w.endedAt;

export function sessionKind(plan: Plan, all: Workout[], now: number): SessionKind {
  const last = runWorkouts(plan, all).at(-1);
  if (!last) return 'full';
  const gap = daysBetween(last.endedAt, now);
  if (gap >= RESTART_AFTER) return 'restart';
  return gap > SHORT_AFTER ? 'short' : 'full';
}

/** Применяет правила недели к строке программы. */
export function prescribe(p: Program, rx: Rx, index: number, week: number, opts: { minor: boolean; half: boolean; lagging: boolean }): Rx {
  const r: Rx = { ...rx, reserve: [...rx.reserve] };
  if (p.beginner) {
    if (week === 1) { r.sets = Math.min(2, rx.sets); r.reserve = [3, 4]; }
    if (week === 2) r.sets = Math.min(index < 3 ? 3 : 2, rx.sets);
  } else {
    if (week === 1) r.reserve = [rx.reserve[0] + 1, rx.reserve[1] + 1];
    if (week >= 5 && week <= 7) {
      r.reserve = [rx.reserve[0], rx.reserve[0]];
      if (opts.lagging) r.sets += 1;
    }
    if (week === 8) r.reserve = [1, 1];
  }
  if (opts.minor) {
    r.sets = Math.min(2, r.sets);
    r.reserve = [3, 4];
    if (r.unit === 'reps') { r.lo = 10; r.hi = 15; }
  }
  if (opts.half && week === 1) r.sets = Math.ceil(r.sets / 2);
  return r;
}

const doneSets = (i: ItemLog) => i.sets.filter((s) => s.done);
const roundTo = (x: number, step: number) => Math.round(x / step) * step;

/** Сделан верх диапазона во всех подходах, и последний подход не был на пределе. */
export function earnedMore(i: ItemLog): boolean {
  const sets = doneSets(i);
  return sets.length >= i.rx.sets && sets.every((s) => s.reps >= i.rx.hi) && !tooHard(i.rx, sets.at(-1)!.rir);
}
export const tooHard = (rx: Rx, rir: number | null) => rir === 0 && rx.reserve[0] >= 1;
export const tooEasy = (rx: Rx, rir: number | null) => rir !== null && rir >= Math.min(5, rx.reserve[1] + 2);

function below(i: ItemLog): boolean {
  const sets = doneSets(i);
  return sets.length > 0 && sets.reduce((a, s) => a + s.reps, 0) / sets.length < i.rx.lo;
}

/** Насколько прибавить: ноги и тяги растут быстрее верха, но ни двойной шаг, ни прибавка подростку не больше 10% (ACSM 2009: 2–10%). */
function increment(id: string, m: Meta, kg: number, i: ItemLog, minor: boolean): number {
  if (minor) return Math.max(0.5, Math.floor((kg * 0.1) / 0.5) * 0.5);
  const heavy = m.load === 'bar' && (m.group === 'leg' || m.group === 'back') && id !== 'hip-thrust';
  const easy = (doneSets(i).at(-1)?.rir ?? 0) > i.rx.reserve[1];
  return heavy && easy && m.step * 2 <= kg * 0.1 ? m.step * 2 : m.step;
}

const LIFT: Record<string, Lift> = { 'bench-press': 'bench', 'back-squat': 'squat', deadlift: 'deadlift' };
/** Первый вес посчитан по жиму, приседу или тяге из знакомства, а не взят общий для уровня. */
export const namedWeight = (id: string, p: Profile) =>
  !isMinor(p.age) && !!(p.strength?.max[LIFT[id]] ?? p.strength?.max[RELATED[id]?.[0]]);

/** Легче пустого грифа штанга не бывает. Если стартовый вес ниже 20, значит, начинают с лёгкого грифа. */
const floorOf = (m: Meta) => (m.load === 'bar' ? Math.min(BAR_KG, m.start || BAR_KG) : 0);

export interface Target { kg: number; reps: number; reason: 'first' | 'same' | 'up' | 'down' | 'return' | 'record' }

interface Ctx { plan: Plan; profile: Profile; workouts: Workout[]; kind: SessionKind; week: number; day: number }

/** С какого веса и на сколько повторов начать сегодня. */
export function target(id: string, rx: Rx, c: Ctx): Target {
  const t = estimate(id, rx, c);
  // Человек сам записал меньше: значит, у него лёгкий гриф, и ниже этого веса тоже не идём.
  const used = c.workouts.flatMap((w) => w.items.filter((i) => i.card === id).flatMap((i) => doneSets(i).map((s) => s.kg)));
  return { ...t, kg: Math.max(Math.min(floorOf(META[id]), ...used), t.kg) };
}
function estimate(id: string, rx: Rx, c: Ctx): Target {
  const m = META[id];
  const kgBased = hasKg(m.load);
  const minor = isMinor(c.profile.age);
  // После долгого перерыва прежние веса годятся только как ориентир: берём половину.
  const base = c.plan.weekBase;
  const cutoff = base ? (runWorkouts(c.plan, c.workouts)[base - 1]?.endedAt ?? 0) : 0;
  const past = c.workouts.flatMap((w) =>
    w.items.filter((i) => i.card === id && doneSets(i).length).map((i) => ({ w, i })),
  );
  const last = past.at(-1);
  const step = m.step || 1;
  const clean = (kg: number) => Math.max(0, roundTo(kg, minor ? 0.5 : step));
  // assist: помощь, поэтому «тяжелее» означает меньше килограммов.
  const harder = (kg: number, by: number) => Math.max(0, m.load === 'assist' ? kg - by : kg + by);
  const lighter = (kg: number, share: number) =>
    m.load === 'assist' ? clean(kg * (2 - share)) : Math.min(clean(kg * share), kg);

  if (!last) {
    const maxes = c.profile.strength?.max;
    const own = LIFT[id] && maxes?.[LIFT[id]];
    const rel = RELATED[id];
    // Для похожего упражнения берём ещё на 10% меньше: перевод приблизительный.
    const max = own ?? (rel && maxes?.[rel[0]] ? maxes[rel[0]]! * rel[1] * 0.9 : undefined);
    const factor = minor || c.profile.hadBreak || !m.start || m.load === 'assist' || m.load === 'bag' ? 1 : LEVEL_START[c.profile.level];
    // После долгого перерыва половина прежнего веса, как в карточке long-break.
    const back = c.profile.hadBreak ? 0.5 : 1;
    const kg = max && !minor
      ? Math.max(m.load === 'bar' ? 20 : step, Math.floor((max * back) / (1 + (rx.hi + rx.reserve[1]) / 30) / step) * step)
      : Math.floor((m.start * factor) / step) * step;
    return { kg: kgBased ? kg : 0, reps: rx.lo, reason: 'first' };
  }

  const same = past.filter(({ w }) => w.kind !== 'short' && w.endedAt > cutoff && w.programId === c.plan.programId && w.day === c.day);
  // На восьмой неделе берут вес первой, чтобы сравнить себя. Второй круг начинаем не с него, а с последнего рабочего.
  const working = same.filter(({ w }) => w.week < 8);
  const ref = working.at(-1) ?? same.at(-1);
  const top = (i: ItemLog) => doneSets(i).at(-1)!;

  const beforeBreak = c.kind === 'restart' || last.w.endedAt <= cutoff;
  if (beforeBreak || c.kind === 'short') {
    return { kg: kgBased ? lighter(top(last.i).kg, beforeBreak ? 0.5 : 0.9) : 0, reps: rx.lo, reason: 'return' };
  }
  if (!ref) {
    // Это же упражнение было в другой день с другим диапазоном: пересчитываем через оценку максимума.
    const from = past.findLast(({ w }) => w.week < 8)?.i ?? last.i;
    const s = top(from);
    const convertible = kgBased && m.load !== 'assist' && s.kg > 0 && from.rx.unit === 'reps';
    const kg = convertible
      ? clean(estimateMax(s.kg, s.reps + (s.rir ?? 1)) / (1 + (rx.hi + rx.reserve[0]) / 30))
      : s.kg;
    return { kg: kgBased ? kg : 0, reps: rx.lo, reason: 'same' };
  }

  const s = top(ref.i);
  if (c.week === 8) {
    const w1 = same.find(({ w }) => w.runId === c.plan.runId && w.week === 1);
    if (w1) return { kg: top(w1.i).kg, reps: Math.max(rx.hi, s.reps), reason: 'record' };
  }
  if (!kgBased) return { kg: 0, reps: Math.min(rx.hi, Math.max(rx.lo, s.reps + (rx.unit === 'sec' ? 5 : 1))), reason: 'same' };
  if (earnedMore(ref.i)) {
    return { kg: harder(s.kg, increment(id, m, s.kg, ref.i, minor)), reps: rx.lo, reason: 'up' };
  }
  const prev = working.at(-2);
  if (prev && below(ref.i) && below(prev.i) && s.kg > 0) {
    const kg = lighter(s.kg, 0.95);
    return { kg: kg === s.kg && m.load !== 'assist' ? Math.max(0, s.kg - step) : kg, reps: rx.lo, reason: 'down' };
  }
  return { kg: s.kg, reps: Math.min(rx.hi, Math.max(rx.lo, Math.min(...doneSets(ref.i).map((x) => x.reps)) + 1)), reason: 'same' };
}

export interface PlannedItem { slot: string; card: string; rx: Rx; target: Target }

export function planSession(profile: Profile, plan: Plan, workouts: Workout[], kind: SessionKind): PlannedItem[] {
  const p = program(plan.programId);
  const pos = position(plan, workouts);
  const minor = isMinor(profile.age);
  let list = p.days[pos.day].exercises.map((e, i) => {
    const card = plan.variants[e.card] ?? e.card;
    const rx = prescribe(p, e.rx, i, pos.week, { minor, half: plan.halfFirstWeek, lagging: plan.lagging === e.card });
    return { slot: e.card, card, rx: card === e.card ? rx : rxFor(card, rx, minor) };
  });
  if (kind === 'short') list = list.slice(0, 2).map((x) => ({ ...x, rx: { ...x.rx, sets: Math.min(2, x.rx.sets) } }));
  return list.map((x) => ({
    ...x,
    target: target(x.card, x.rx, { plan, profile, workouts, kind, week: pos.week, day: pos.day }),
  }));
}

export function startWorkout(profile: Profile, plan: Plan, workouts: Workout[], kind: SessionKind, now: number): Workout {
  const pos = position(plan, workouts);
  return {
    id: `w${now}`,
    runId: plan.runId,
    programId: plan.programId,
    day: pos.day,
    week: pos.week,
    kind,
    startedAt: now,
    endedAt: 0,
    items: planSession(profile, plan, workouts, kind).map(({ slot, card, rx, target: t }) => ({
      slot, card, rx, skipped: false, sets: freshSets(rx, t),
    })),
  };
}

/** То же место в тренировке, но с другим упражнением: счёт, вес и повторы считаются заново. */
export function swapped(profile: Profile, plan: Plan, workouts: Workout[], kind: SessionKind, i: ItemLog, card: string): ItemLog {
  const x = planSession(profile, { ...plan, variants: { ...plan.variants, [i.slot]: card } }, workouts, kind).find((q) => q.slot === i.slot);
  return x ? { slot: i.slot, card, rx: x.rx, skipped: false, sets: freshSets(x.rx, x.target) } : i;
}

export const freshSets = (rx: Rx, t: Pick<Target, 'kg' | 'reps'>): SetLog[] =>
  Array.from({ length: rx.sets }, () => ({ kg: t.kg, reps: t.reps, done: false, rir: null }));

/** Меняет вес оставшихся подходов после ответа «сколько ещё смог бы». */
export function adjustAfter(i: ItemLog, rir: number): ItemLog {
  const m = META[i.card];
  const dir = tooHard(i.rx, rir) ? -1 : tooEasy(i.rx, rir) ? 1 : 0;
  if (!dir || !(i.loaded ?? hasKg(m.load))) return i;
  const step = i.step ?? m.step;
  // Запас 5 и больше у опытного: вес совсем мимо, прибавляем сразу около 10%.
  const now = i.sets.findLast((s) => s.done)?.kg ?? 0;
  const jump = dir > 0 && rir >= 5 && i.rx.reserve[0] < 3 ? Math.max(step, roundTo(now * 0.1, step)) : step;
  const by = (m.load === 'assist' ? -dir : dir) * jump;
  return { ...i, sets: i.sets.map((s) => (s.done ? s : { ...s, kg: Math.max(Math.min(floorOf(m), s.kg), s.kg + by) })) };
}

const ODD: Partial<Record<Meta['load'], number>> = { bar: 200, db: 50, machine: 300, bag: 40, added: 60, assist: 100 };
/** Похоже на опечатку: 500 кг вместо 50. usual: вес прошлого раза или из программы. Возвращает вопрос или пустую строку. */
export function oddSet(i: ItemLog, x: Pick<SetLog, 'kg' | 'reps'>, usual: number | null): string {
  const n = (v: number) => String(v).replace('.', ',');
  // Вес из плана мы предложили сами, даже если прошлый раз был намного легче.
  const planned = !!i.plan && x.kg >= i.plan * 0.75 && x.kg <= i.plan * 1.1;
  if (x.kg > 0 && !planned) {
    if (usual ? x.kg > Math.max(usual * 1.5, usual + 15) || (usual >= 20 && x.kg < usual * 0.4) : x.kg > (ODD[META[i.card].load] ?? 200)) {
      return `Точно ${n(x.kg)} кг?${usual ? ` Обычно около ${n(usual)}.` : ''}`;
    }
  }
  if (x.reps > Math.max(i.rx.hi * 3, i.rx.unit === 'sec' ? 300 : 50)) return `Точно ${x.reps} ${i.rx.unit === 'sec' ? 'секунд' : 'раз'}? Цель была до ${i.rx.hi}.`;
  return '';
}

/** Забытая тренировка: после последнего подхода прошло больше двух часов. */
const FORGOTTEN_MS = 2 * 3_600_000;
const lastSetAt = (w: Workout) => Math.max(w.startedAt, ...w.items.flatMap((i) => i.sets.map((s) => (s.done ? s.at ?? 0 : 0))));
export const isForgotten = (w: Workout, now: number) => now - lastSetAt(w) > FORGOTTEN_MS;
export const endOf = (w: Workout, now: number) => (isForgotten(w, now) ? lastSetAt(w) : now);

export interface VariantChange { slot: string; from: string; to: string; dir: 'up' | 'down' }

/** Рост без весов: 15 чистых повторов во всех подходах дают вариант сложнее, меньше 6 легче. */
export function variantChanges(w: Workout): VariantChange[] {
  return w.items.flatMap((i): VariantChange[] => {
    const m = META[i.card];
    const sets = doneSets(i);
    if (i.skipped || !sets.length || i.rx.unit !== 'reps' || m.load !== 'body') return [];
    const all15 = sets.length >= i.rx.sets && sets.every((s) => s.reps >= Math.max(15, i.rx.hi));
    if (m.harder && all15 && !tooHard(i.rx, sets.at(-1)!.rir)) return [{ slot: i.slot, from: i.card, to: m.harder, dir: 'up' }];
    if (m.easier && sets.every((s) => s.reps < 6)) return [{ slot: i.slot, from: i.card, to: m.easier, dir: 'down' }];
    return [];
  });
}

export const title = (id: string) => findCard(id)?.title ?? id;
