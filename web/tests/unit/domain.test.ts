import { describe, expect, it } from 'vitest';
import { card, CORE, exercise, kb, spheres, visibleCards } from '../../src/content/kb';
import { hasKg, META } from '../../src/content/exerciseMeta';
import { DAY_MS, nextTraining, plural, weekday } from '../../src/domain/dates';
import { availablePrograms, levelFor, recommend } from '../../src/domain/levels';
import { program, programs } from '../../src/domain/programs';
import { platesPerSide } from '../../src/domain/plates';
import { bestSet, groupGain, records, trends } from '../../src/domain/progress';
import { adjustAfter, endOf, isForgotten, namedWeight, planSession, position, prescribe, sessionKind, startWorkout, swapped, variantChanges } from '../../src/domain/session';
import { active, bySphere, canTake, cardOfDay, drop, take, toggleDay } from '../../src/domain/practices';
import { EMPTY, getState, parseState, removeWorkout, setState } from '../../src/domain/store';
import { reminderTimes } from '../../src/domain/reminders';
import type { Plan, Profile, Workout } from '../../src/domain/types';

const T0 = new Date(2026, 11, 28, 18, 30).getTime(); // понедельник
const adult: Profile = { age: '18+', goal: 'strength', place: 'зал', level: 'средний', hadBreak: false, strength: null, access: 'program' };
const plan = (programId: string, days: number[], extra: Partial<Plan> = {}): Plan => ({
  runId: 'r', programId, days, time: '18:30', weekBase: 0, halfFirstWeek: false, variants: {}, lagging: null, ...extra,
});
/** Проходит тренировку: reps и rir одинаковые во всех подходах. */
function run(profile: Profile, p: Plan, all: Workout[], at: number, reps: number | 'hi', rir: number): Workout {
  const w = startWorkout(profile, p, all, sessionKind(p, all, at), at);
  w.endedAt = at + 3_600_000;
  for (const i of w.items) i.sets = i.sets.map((s) => ({ ...s, reps: reps === 'hi' ? i.rx.hi : reps, done: true, rir }));
  return w;
}

describe('контент', () => {
  it('у каждого упражнения есть карта мышц, ссылки ведут на существующие карточки и источники', () => {
    for (const c of kb.cards) {
      for (const s of c.sources) expect(kb.sources[s], `${c.id}: ${s}`).toBeTruthy();
      if (c.type !== 'exercise') continue;
      expect(META[c.id], c.id).toBeTruthy();
      for (const s of c.swaps) expect(exercise(s)).toBeTruthy();
    }
    for (const p of programs) for (const d of p.days) for (const e of d.exercises) {
      expect(exercise(e.card)).toBeTruthy();
      expect(e.rx.lo).toBeLessThanOrEqual(e.rx.hi);
      expect(e.rx.rest).toBeGreaterThan(0);
    }
    for (const p of programs) expect(p.weekNotes.filter(Boolean)).toHaveLength(p.weeks);
  });
  it('разбирает повторы, секунды и «на ногу»', () => {
    const all = programs.flatMap((p) => p.days.flatMap((d) => d.exercises));
    expect(all.find((e) => e.card === 'plank')!.rx).toMatchObject({ lo: 20, hi: 45, unit: 'sec' });
    expect(all.find((e) => e.card === 'reverse-lunge')!.rx).toMatchObject({ lo: 8, hi: 8, unit: 'reps', per: 'на ногу' });
    expect(program('gym-adv-5').days[2].exercises[2].rx.reserve).toEqual([0, 0]);
  });
});

describe('уровень и возраст', () => {
  it('считает уровень, продвинутый только от 12 месяцев', () => {
    expect(levelFor({ months: 1, break: 1, technique: 1 }, null)).toBe('новичок');
    expect(levelFor({ months: 2, break: 4, technique: 4 }, null)).toBe('средний');
    expect(levelFor({ months: 4, break: 4, technique: 3 }, null)).toBe('продвинутый');
  });
  it('сила меняет уровень только если выбран пол для порогов', () => {
    const a = { months: 3, break: 4, technique: 2 };
    const s = { bodyKg: 80, max: { bench: 40 } };
    expect(levelFor(a, { ...s, sex: null })).toBe('продвинутый');
    expect(levelFor(a, { ...s, sex: 'men' })).toBe('средний');
  });
  it('подросткам никогда не предлагаются тяжёлые программы и карточки', () => {
    for (const age of ['u14', '14-17'] as const) for (const place of ['зал', 'дом'] as const) {
      expect(availablePrograms(age, 'продвинутый', place).every((p) => p.beginner)).toBe(true);
      expect(program(recommend(age, 'продвинутый', place, 'strength')).beginner).toBe(true);
    }
    const ids = visibleCards(true).map((c) => c.id);
    for (const id of ['weight-loss', 'supplements', 'gain-mass', 'heavy-sets', 'barbell-alone']) expect(ids).not.toContain(id);
  });
  it('взрослый может взять программу на уровень выше', () => {
    expect(availablePrograms('18+', 'новичок', 'зал').map((p) => p.id)).toEqual(['gym-4w', 'gym-int-4', 'gym-heavy-3']);
    expect(recommend('18+', 'средний', 'зал', 'strength')).toBe('gym-heavy-3');
    expect(recommend('18+', 'средний', 'зал', 'muscle')).toBe('gym-int-4');
  });
});

describe('назначение на неделю', () => {
  const none = { minor: false, half: false, lagging: false };
  it('новичок: 2 подхода, потом 3 в первых трёх', () => {
    const p = program('gym-4w');
    const sets = (w: number) => p.days[0].exercises.map((e, i) => prescribe(p, e.rx, i, w, none).sets);
    expect(sets(1)).toEqual([2, 2, 2, 2, 2, 2]);
    expect(sets(2)).toEqual([3, 3, 3, 2, 2, 2]);
    expect(sets(3)).toEqual([3, 3, 3, 3, 2, 2]);
  });
  it('опытный: запас шире в первую неделю, ближе к отказу на 5–7', () => {
    const p = program('gym-int-4');
    const rx = p.days[0].exercises[0].rx;
    expect(prescribe(p, rx, 0, 1, none).reserve).toEqual([2, 3]);
    expect(prescribe(p, rx, 0, 3, none).reserve).toEqual([1, 2]);
    expect(prescribe(p, rx, 0, 6, { ...none, lagging: true })).toMatchObject({ reserve: [1, 1], sets: 5 });
    expect(prescribe(p, rx, 0, 1, { ...none, half: true }).sets).toBe(2);
    expect(prescribe(p, rx, 0, 2, { ...none, half: true }).sets).toBe(4);
  });
  it('подросток: не больше 2 подходов, 10–15 повторов, запас от 3', () => {
    const p = program('gym-4w');
    for (const w of [1, 2, 3, 4]) for (const [i, e] of p.days[0].exercises.entries()) {
      const r = prescribe(p, e.rx, i, w, { ...none, minor: true });
      expect(r.sets).toBeLessThanOrEqual(2);
      expect(r.reserve[0]).toBeGreaterThanOrEqual(3);
      if (r.unit === 'reps') expect([r.lo, r.hi]).toEqual([10, 15]);
    }
  });
});

describe('рост нагрузки', () => {
  const p = plan('gym-heavy-3', [0, 2, 4]);
  it('верх диапазона во всех подходах прибавляет вес, середина прибавляет повтор', () => {
    const all: Workout[] = [];
    for (const d of [0, 2, 4]) all.push(run(adult, p, all, T0 + d * DAY_MS, 'hi', 2));
    const up = planSession(adult, p, all, 'full');
    const bench = all[0].items.find((i) => i.card === 'bench-press')!;
    expect(up.find((i) => i.card === 'bench-press')!.target).toMatchObject({ kg: bench.sets[0].kg + 2.5, reason: 'up' });
    const mid = [run(adult, p, [], T0, 5, 2), ...all.slice(1)];
    expect(planSession(adult, p, mid, 'full')[0].target).toMatchObject({ reps: 6, reason: 'same' });
  });
  it('на пределе вес не растёт', () => {
    const one = plan('gym-4w', [0, 2, 4]);
    const a = run(adult, one, [], T0, 'hi', 0);
    const b = run(adult, one, [a], T0 + 2 * DAY_MS, 'hi', 0);
    expect(planSession(adult, one, [a, b], 'full')[0].target.reason).toBe('same');
  });
  it('две тренировки ниже диапазона снижают вес', () => {
    const one = plan('gym-4w', [0, 2, 4]);
    const all: Workout[] = [];
    for (let i = 0; i < 4; i++) all.push(run(adult, one, all, T0 + i * 2 * DAY_MS, 4, 1));
    const t = planSession(adult, one, all, 'full')[0].target;
    expect(t.reason).toBe('down');
    expect(t.kg).toBeLessThan(all[2].items[0].sets[0].kg);
  });
  it('подростку прибавляет не больше 10%', () => {
    const teen: Profile = { ...adult, age: '14-17', level: 'новичок' };
    const one = plan('gym-4w', [0, 2, 4]);
    const a = run(teen, one, [], T0, 15, 4);
    a.items[0].sets = a.items[0].sets.map((s) => ({ ...s, kg: 20 }));
    const b = run(teen, one, [a], T0 + 2 * DAY_MS, 15, 4);
    expect(planSession(teen, one, [a, b], 'full')[0].target.kg).toBe(22);
  });
  it('неделя 8 возвращает вес первой недели', () => {
    const all: Workout[] = [];
    for (let i = 0; i < 21; i++) all.push(run(adult, p, all, T0 + i * 2 * DAY_MS, 'hi', 2));
    expect(position(p, all)).toMatchObject({ week: 8, day: 0, done: 21, total: 24 });
    const t = planSession(adult, p, all, 'full')[0].target;
    expect(t).toMatchObject({ kg: all[0].items[0].sets[0].kg, reason: 'record' });
  });
  it('ответ о запасе меняет вес только оставшихся подходов', () => {
    const w = startWorkout(adult, p, [], 'full', T0);
    const i = { ...w.items[0], sets: w.items[0].sets.map((s, n) => ({ ...s, done: n === 0 })) };
    expect(adjustAfter(i, 0).sets.map((s) => s.kg)).toEqual([50, 47.5, 47.5, 47.5]);
    expect(adjustAfter(i, 5).sets.map((s) => s.kg)).toEqual([50, 55, 55, 55]);
    expect(adjustAfter(i, 2)).toBe(i);
  });
  it('дома 15 чистых повторов дают вариант сложнее', () => {
    const home = plan('home-4w', [0, 2, 4]);
    const w = run({ ...adult, place: 'дом' }, home, [], T0, 15, 3);
    expect(variantChanges(w)).toContainEqual({ slot: 'push-up-incline', from: 'push-up-incline', to: 'push-up', dir: 'up' });
    expect(variantChanges(run(adult, home, [], T0, 5, 1)).find((c) => c.from === 'push-up-incline')?.to).toBe('push-up-wall');
  });
});

describe('перерыв', () => {
  const p = plan('gym-4w', [0, 2, 4]);
  const a = run(adult, p, [], T0, 'hi', 2);
  it('неделя: короткая, месяц: возврат', () => {
    expect(sessionKind(p, [a], T0 + 7 * DAY_MS)).toBe('full');
    expect(sessionKind(p, [a], T0 + 8 * DAY_MS)).toBe('short');
    expect(sessionKind(p, [a], T0 + 28 * DAY_MS)).toBe('restart');
    const short = planSession(adult, p, [a], 'short');
    expect(short).toHaveLength(2);
    expect(short.every((i) => i.rx.sets <= 2)).toBe(true);
  });
  it('после месяца вес вдвое меньше, а сделанные тренировки остаются', () => {
    const b = { ...p, weekBase: 1 };
    expect(position(b, [a])).toMatchObject({ done: 1, week: 1, day: 0, total: 13 });
    const t = planSession(adult, b, [a], 'restart')[0].target;
    expect(t.kg).toBe(a.items[0].sets[0].kg / 2 >= 5 ? Math.round(a.items[0].sets[0].kg / 2 / 2) * 2 : 4);
  });
});

describe('после возвращения', () => {
  const p = plan('gym-4w', [0, 2, 4]);
  const all: Workout[] = [];
  for (let i = 0; i < 4; i++) all.push(run(adult, p, all, T0 + i * 2 * DAY_MS, 9, 2));
  it('короткая тренировка не роняет рабочий вес следующей полной', () => {
    const at = T0 + 20 * DAY_MS;
    const list = [...all, run(adult, p, all, at, 9, 3)];
    expect(list.at(-1)!.kind).toBe('short');
    const next = [...list, run(adult, p, list, at + 2 * DAY_MS, 9, 2)];
    const full = planSession(adult, p, next, 'full')[0];
    expect(full.target.kg).toBe(all[2].items[0].sets[0].kg);
  });
  it('после месяца половина веса держится и во второй тренировке', () => {
    const b = { ...p, weekBase: all.length };
    const at = T0 + 60 * DAY_MS;
    const first = run(adult, b, all, at, 9, 3);
    expect(first).toMatchObject({ kind: 'restart', week: 1, day: 0 });
    const second = planSession(adult, b, [...all, first], 'full')[0];
    expect(second.card).toBe('leg-press');
    expect(second.target).toMatchObject({ kg: 25, reason: 'return' });
  });
});

describe('прогресс и данные', () => {
  it('считает прирост по группе', () => {
    const p = plan('gym-4w', [0, 2, 4]);
    const all: Workout[] = [];
    for (let i = 0; i < 3; i++) all.push(run(adult, p, all, T0 + i * 2 * DAY_MS, 'hi', 2));
    expect(groupGain(trends(all), 'leg')).toMatchObject({ card: 'goblet-squat', gain: 2, unit: 'кг' });
    expect(groupGain(trends(all.slice(0, 1)), 'leg')).toBeNull();
  });
  it('копия читается обратно, битая отклоняется', () => {
    const w = run(adult, plan('gym-4w', [0]), [], T0, 8, 2);
    const s = { ...EMPTY, profile: adult, plan: plan('gym-4w', [0]), workouts: [w] };
    expect(parseState(JSON.stringify(s))).toEqual(s);
    for (const bad of ['', '{}', '[]', '{"v":2}', JSON.stringify({ ...s, workouts: [{}] }), JSON.stringify({ ...s, plan: { ...s.plan, programId: 'x' } })]) {
      expect(parseState(bad)).toBeNull();
    }
  });
  it('даты и слова', () => {
    expect(weekday(T0)).toBe(0);
    expect(weekday(nextTraining([0, 2], T0)!)).toBe(2);
    expect(weekday(nextTraining([0], T0)!)).toBe(0);
    expect([1, 2, 5, 11, 21, 112].map((n) => plural(n, 'а', 'б', 'в'))).toEqual(['а', 'б', 'в', 'в', 'а', 'в']);
  });
});

describe('сферы и дела', () => {
  it('карточка сферы ссылается на существующую сферу, id не повторяются', () => {
    const names = new Set(kb.other_spheres.map((x) => x.sphere));
    for (const c of kb.cards) if (c.sphere !== undefined) expect(names.has(c.sphere), c.id).toBe(true);
    expect(new Set(kb.cards.map((c) => c.id)).size).toBe(kb.cards.length);
    expect(spheres(false)[0].name).toBe(CORE);
    expect(spheres(true).some((x) => x.name === 'Отношения')).toBe(false);
    expect(spheres(false).reduce((n, x) => n + x.cards.length, 0)).toBe(kb.cards.length);
  });
  it('не больше трёх дел, возврат дела сохраняет историю', () => {
    const ids = kb.cards.filter(canTake).slice(0, 4).map((c) => c.id);
    let list = ids.reduce((l, id) => take(l, id, T0), [] as ReturnType<typeof take>);
    expect(active(list)).toHaveLength(3);
    list = toggleDay(toggleDay(list, ids[0], T0), ids[0], T0 + DAY_MS);
    expect(bySphere(list, T0 + DAY_MS).get(CORE)).toBe(2);
    expect(bySphere(list, T0 + 40 * DAY_MS).size).toBe(0);
    expect(toggleDay(list, ids[0], T0)[0].days).toHaveLength(1);
    list = drop(drop(list, ids[0]), ids[1]);
    expect(list).toHaveLength(2);
    expect(take(list, ids[0], T0)[0]).toMatchObject({ active: true, days: list[0].days });
    expect(cardOfDay(true, [], ids, 5)).not.toBeNull();
    for (const x of kb.other_spheres) for (let d = 0; d < 10; d++) expect(cardOfDay(false, [x.sphere], [], d)?.id ?? '', x.sphere).not.toMatch(/^$|crisis|panic|hurt|blackmail|control/);
  });
  it('старые данные без дел открываются', () => {
    const { practices: _p, focus: _f, ...old } = EMPTY;
    expect(parseState(JSON.stringify(old))).toEqual(EMPTY);
    expect(parseState(JSON.stringify({ ...EMPTY, practices: [{}] }))).toBeNull();
  });
  it('удаление записи до перерыва сдвигает отсчёт недель', () => {
    (globalThis as { localStorage?: unknown }).localStorage ??= { setItem() {}, getItem: () => null };
    const p = plan('gym-4w', [0, 2, 4], { weekBase: 2 });
    const all: Workout[] = [];
    for (let i = 0; i < 3; i++) all.push(run(adult, { ...p, weekBase: 0 }, all, T0 + i * 2 * DAY_MS, 9, 2));
    setState({ ...EMPTY, profile: adult, plan: p, workouts: all });
    removeWorkout(all[2].id);
    expect(getState().plan!.weekBase).toBe(2);
    removeWorkout(all[0].id);
    expect(getState()).toMatchObject({ plan: { weekBase: 1 }, workouts: [{ id: all[1].id }] });
  });
});

describe('напоминания', () => {
  it('за 30 минут, без сегодняшнего дня после тренировки, не больше остатка программы', () => {
    const p = plan('gym-4w', [0, 2, 4]);
    const morning = new Date(2026, 11, 28, 9).getTime();
    const times = reminderTimes(p, [], morning);
    expect(times).toHaveLength(12);
    expect(new Date(times[0])).toEqual(new Date(2026, 11, 28, 18, 0));
    const w = run(adult, p, [], morning, 9, 2);
    const later = reminderTimes(p, [w], morning + 2 * 3_600_000);
    expect(later).toHaveLength(11);
    expect(weekday(later[0])).toBe(2);
    expect(reminderTimes({ ...p, time: '00:10' }, [], morning)[0]).toBe(new Date(2026, 11, 29, 23, 40).getTime());
  });
});

describe('старт опытного', () => {
  const first = (profile: Profile, id: string) => {
    const p = plan('gym-adv-5', [0, 1, 3, 4, 5]);
    for (let done = 0; done < 5; done++) {
      const all = Array.from({ length: done }, (_, n) => ({ ...startWorkout(profile, p, [], 'full', T0), items: [], endedAt: T0 + n }));
      const x = planSession(profile, p, all, 'full').find((i) => i.card === id);
      if (x) return x.target.kg;
    }
    throw new Error(id);
  };
  const pro: Profile = { ...adult, level: 'продвинутый' };
  it('без названных весов старт выше, чем у новичка, а после перерыва нет', () => {
    expect(first(pro, 'back-squat')).toBeGreaterThan(META['back-squat'].start * 1.5);
    expect(first({ ...pro, hadBreak: true }, 'back-squat')).toBe(META['back-squat'].start);
  });
  it('после долгого перерыва названный вес делится пополам', () => {
    const s: Profile = { ...pro, strength: { bodyKg: 80, sex: 'men', max: { squat: 150 } } };
    const full = first(s, 'back-squat');
    const back = first({ ...s, hadBreak: true }, 'back-squat');
    expect(back).toBeLessThanOrEqual(full / 2);
    expect(back).toBeGreaterThan(full / 2 - 2.5);
  });
  it('жим 100 на 5 даёт похожим упражнениям разумный вес', () => {
    const s: Profile = { ...pro, strength: { bodyKg: 80, sex: 'men', max: { bench: 116 } } };
    expect(first(s, 'incline-db')).toBeGreaterThanOrEqual(20);
    expect(first(s, 'incline-db')).toBeLessThanOrEqual(30);
    expect(first(s, 'overhead-press')).toBeLessThan(60);
    expect(first(s, 'lateral-raise')).toBeLessThanOrEqual(10);
  });
});

describe('блины, рекорды и забытая тренировка', () => {
  it('раскладывает блины на сторону', () => {
    expect(platesPerSide(100)).toEqual({ plates: [25, 15], rest: 0 });
    expect(platesPerSide(62.5)).toEqual({ plates: [20, 1.25], rest: 0 });
    expect(platesPerSide(20).plates).toEqual([]);
    expect(platesPerSide(21).rest).toBeCloseTo(0.5);
  });
  it('первая запись не рекорд, больший вес рекорд, лёгкая тренировка нет', () => {
    const p = plan('gym-adv-5', [0, 1, 3, 4, 5]);
    const a = run(adult, p, [], T0, 5, 1);
    const id = a.items.find((i) => bestSet([a], i.card))!.card;
    const at = (kg: number, day: number): Workout => ({ ...a, id: `x${day}`, endedAt: a.endedAt + day * DAY_MS, items: a.items.map((i) => ({ ...i, sets: i.sets.map((s) => ({ ...s, kg })) })) });
    const [x, y, z] = [at(50, 1), at(60, 2), at(55, 3)];
    expect(records(x, [x]).size).toBe(0);
    expect(records(y, [x, y]).has(id)).toBe(true);
    expect(records(z, [x, y, z]).size).toBe(0);
    expect(bestSet([x, y, z], id)).toMatchObject({ kg: 60, at: y.endedAt });
  });
  it('забытая тренировка заканчивается последним подходом', () => {
    const w = startWorkout(adult, plan('gym-4w', [0, 2, 4]), [], 'full', T0);
    w.items[0].sets[0] = { ...w.items[0].sets[0], done: true, at: T0 + 600_000 };
    expect(endOf(w, T0 + 1_200_000)).toBe(T0 + 1_200_000);
    expect(isForgotten(w, T0 + DAY_MS)).toBe(true);
    expect(endOf(w, T0 + DAY_MS)).toBe(T0 + 600_000);
  });
});

describe('все программы от начала до конца', () => {
  /** Человек с заданной силой: сколько повторов выйдет с этим весом, решает оценка максимума. */
  const simulate = (profile: Profile, programId: string, days: number[], strong: number) => {
    const p = plan(programId, days);
    const all: Workout[] = [];
    let current = p;
    let at = T0;
    while (!position(current, all).finished) {
      const w = startWorkout(profile, current, all, sessionKind(current, all, at), at);
      for (const [n, item] of w.items.entries()) {
        const m = META[item.card];
        let i = item;
        for (let k = 0; k < i.sets.length; k++) {
          const s = i.sets[k];
          const max = m.load === 'assist' ? 0 : Math.max(1, m.start * strong * (1 + all.length * 0.004));
          const can = m.load === 'assist' ? 12 : hasKg(m.load) && m.start ? Math.max(1, Math.round((max / Math.max(s.kg, 0.5) - 1) * 30)) : 14;
          const reps = Math.max(1, Math.min(can, i.rx.hi));
          const rir = Math.min(5, Math.max(0, can - reps));
          i = { ...i, sets: i.sets.map((x, q) => (q === k ? { ...x, reps, done: true, rir } : x)) };
          i = adjustAfter(i, rir);
        }
        w.items[n] = i;
      }
      w.endedAt = at + 3_600_000;
      const variants = { ...current.variants };
      for (const v of variantChanges(w)) variants[v.slot] = v.to;
      current = { ...current, variants };
      all.push(w);
      at += 2 * DAY_MS;
    }
    return all;
  };
  const minorP: Profile = { ...adult, age: '14-17', level: 'новичок' };
  for (const p of programs) for (const [who, strong] of [['слабый', 1.1], ['средний', 2], ['сильный', 3.5]] as const)
    it(`${p.id}, ${who}`, () => {
      const profile = p.beginner ? minorP : { ...adult, level: p.minLevel };
      const days = [0, 2, 4, 5, 6].slice(0, p.perWeek[0]).sort();
      const all = simulate(profile, p.id, days, strong);
      expect(all).toHaveLength(p.weeks * p.perWeek[0]);
      for (const w of all) for (const i of w.items) for (const s of i.sets) {
        expect(Number.isFinite(s.kg) && s.kg >= 0, `${i.card} ${s.kg}`).toBe(true);
        expect(s.reps).toBeGreaterThan(0);
      }
      // К концу программы рабочий вес близок к силе человека: не застрял внизу и не улетел выше предела.
      for (const id of new Set(all.flatMap((w) => w.items.map((i) => i.card)))) {
        const m = META[id];
        if (!hasKg(m.load) || !m.start || m.load === 'assist') continue;
        // На восьмой неделе вес возвращают к первой, это проверка роста, поэтому смотрим недели до неё.
        const last = all.filter((w) => w.week < 8).flatMap((w) => w.items).filter((i) => i.card === id).at(-1)!;
        const max = m.start * strong * (1 + all.length * 0.004);
        const load = last.sets.at(-1)!.kg / max;
        expect(load, `${id}: ${last.sets.at(-1)!.kg} из ${max.toFixed(0)}`).toBeLessThanOrEqual(1.05);
        if (process.env.SIM) console.log(p.id, who, id, last.rx.lo, last.rx.hi, last.sets.at(-1)!.kg, max.toFixed(0), load.toFixed(2));
      }
    });
});

it('подсказка «вес посчитан по твоим данным» только там, где он правда посчитан', () => {
  const s: Profile = { ...adult, strength: { bodyKg: 80, sex: 'men', max: { squat: 150 } } };
  expect(namedWeight('back-squat', s)).toBe(true);
  expect(namedWeight('bench-press', s)).toBe(false);
  expect(namedWeight('back-squat', adult)).toBe(false);
  expect(namedWeight('back-squat', { ...s, age: '14-17' })).toBe(false);
});

it('тяжёлые темы не выпадают делом дня', () => {
  for (const id of ['emo-crisis', 'social-hurt', 'social-blackmail', 'social-bullying', 'couple-control', 'emo-grief', 'couple-breakup', 'couple-consent', 'money-pyramid', 'char-forgive-other']) expect(canTake(card(id)!), id).toBe(false);
});

it('карточки о креатине и алкоголе до 18 лет скрыты', () => {
  const ids = visibleCards(true).map((c) => c.id);
  for (const id of ['creatine-adult', 'alcohol-sleep']) { expect(card(id), id).toBeTruthy(); expect(ids).not.toContain(id); }
});

describe('замены упражнений', () => {
  const swap = (profile: Profile, programId: string, slot: string, to: string) => {
    const p = plan(programId, [0, 1, 2, 3, 4].slice(0, program(programId).perWeek[0]));
    const all: Workout[] = [];
    for (let n = 0; n < 5; n++) {
      const w = startWorkout(profile, p, all, 'full', T0 + n * DAY_MS);
      const i = w.items.find((x) => x.slot === slot);
      if (i) return { was: i, now: swapped(profile, p, all, 'full', i, to), back: swapped(profile, p, all, 'full', { ...i, card: to }, slot) };
      all.push({ ...w, items: [], endedAt: T0 + n * DAY_MS + 1 });
    }
    throw new Error(slot);
  };
  it('планка считается секундами, выпады на ногу, жим ногами без «на ногу»', () => {
    const pro: Profile = { ...adult, level: 'продвинутый' };
    const slots = programs.flatMap((p) => p.days.flatMap((d) => d.exercises.map((e) => [p.id, e.card] as const)));
    const at = (id: string) => slots.find(([, c]) => c === id)![0];
    expect(swap(pro, at('hanging-leg-raise'), 'hanging-leg-raise', 'plank').now.rx).toMatchObject({ unit: 'sec', per: '' });
    expect(swap(pro, at('reverse-lunge'), 'reverse-lunge', 'leg-press').now.rx.per).toBe('');
    expect(swap(pro, at('bulgarian-squat'), 'bulgarian-squat', 'reverse-lunge').now.rx.per).toBe('на ногу');
    expect(swap(pro, at('plank'), 'plank', 'dead-bug').now.rx).toMatchObject({ unit: 'reps', per: 'на сторону' });
  });
  it('возврат к своему упражнению возвращает его счёт', () => {
    for (const p of programs) for (const d of p.days) for (const e of d.exercises) for (const to of exercise(e.card).swaps) {
      const { was, back } = swap({ ...adult, level: p.minLevel }, p.id, e.card, to);
      expect(back.rx, `${p.id} ${e.card}`).toEqual(was.rx);
      expect(back.sets).toHaveLength(was.sets.length);
    }
  });
});

describe('живой человек: замены, пропуски, боль и перерывы', () => {
  /** Повторяемая случайность, чтобы падение можно было воспроизвести. */
  const dice = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  for (const p of programs) for (const minor of p.beginner ? [true, false] : [false])
    it(`${p.id}${minor ? ', подросток' : ''}`, () => {
      for (let seed = 1; seed <= 25; seed++) {
        const r = dice(seed * 7919);
        const profile: Profile = { ...adult, age: minor ? '14-17' : '18+', level: minor ? 'новичок' : p.minLevel, hadBreak: r() < 0.3 };
        const days = [0, 1, 3, 4, 5].slice(0, p.perWeek[0]);
        let pl: Plan = { ...plan(p.id, days), halfFirstWeek: profile.hadBreak && !p.beginner };
        const all: Workout[] = [];
        let at = T0;
        let steps = 0;
        while (!position(pl, all).finished) {
          expect(++steps, `${p.id} ${seed}: программа не кончается`).toBeLessThan(400);
          const kind = sessionKind(pl, all, at);
          if (kind === 'restart') pl = { ...pl, weekBase: all.length };
          const w = startWorkout(profile, pl, all, kind, at);
          expect(w.items.length, `${p.id} ${seed}`).toBeGreaterThan(0);
          for (let n = 0; n < w.items.length; n++) {
            let i = w.items[n];
            const used = new Set(w.items.map((x) => x.card));
            const list = exercise(i.card).swaps.filter((id) => !used.has(id) && !(minor && exercise(id).level_from !== 'новичок'));
            if (list.length && r() < 0.2) {
              i = swapped(profile, pl, all, kind, i, list[Math.floor(r() * list.length)]);
              if (r() < 0.3) pl = { ...pl, variants: { ...pl.variants, [i.slot]: i.card } };
            }
            if (r() < 0.1) { w.items[n] = { ...i, skipped: true }; continue; }
            const m = META[i.card];
            for (let k = 0; k < i.sets.length && r() > 0.05; k++) {
              const s = i.sets[k];
              const where = `${p.id} ${seed} ${i.card} ${JSON.stringify(s)}`;
              expect(Number.isFinite(s.kg) && s.kg >= 0 && s.kg < 500, where).toBe(true);
              expect(s.reps, where).toBeGreaterThan(0);
              expect(s.reps, where).toBeLessThanOrEqual(i.rx.unit === 'sec' ? 120 : 40);
              if (!hasKg(m.load)) expect(s.kg, where).toBe(0);
              if (m.load === 'bar') expect(s.kg, where).toBeGreaterThanOrEqual(Math.min(20, m.start || 20));
              expect(i.card === 'plank', where).toBe(i.rx.unit === 'sec');
              const rir = Math.floor(r() * 6);
              i = adjustAfter({ ...i, sets: i.sets.map((x, q) => (q === k ? { ...x, reps: Math.max(1, Math.round(i.rx.lo + (r() - 0.3) * (i.rx.hi - i.rx.lo + 4))), rir, done: true } : x)) }, rir);
            }
            w.items[n] = i;
          }
          at += 3_600_000;
          if (w.items.some((i) => i.sets.some((s) => s.done))) {
            w.endedAt = at;
            const variants = { ...pl.variants };
            for (const v of variantChanges(w)) variants[v.slot] = v.to;
            pl = { ...pl, variants };
            all.push(w);
          }
          at += DAY_MS * (r() < 0.02 ? 35 : r() < 0.06 ? 10 : 2);
          // Записи открываются после сохранения.
          if (all.length % 10 === 0) expect(parseState(JSON.stringify({ ...EMPTY, profile, plan: pl, workouts: all }))).not.toBeNull();
        }
      }
    });
});

it('штанга не бывает легче грифа, а свой лёгкий гриф запоминается', () => {
  const p = plan('gym-heavy-3', [0, 2, 4]);
  const day = p.days.length && program('gym-heavy-3').days.findIndex((d) => d.exercises.some((e) => e.card === 'bench-press'));
  const w = (kg: number, n: number): Workout => {
    const x = startWorkout(adult, p, [], 'full', T0);
    return { ...x, day, endedAt: T0 + n, items: planSession(adult, p, Array.from({ length: day }, (_, k) => ({ ...x, id: `${k}`, items: [], endedAt: k })), 'full').filter((i) => i.card === 'bench-press').map((i) => ({ slot: i.slot, card: i.card, rx: i.rx, skipped: false, sets: i.target && [{ kg, reps: 1, rir: 0, done: true }] })) };
  };
  const next = (kg: number) => {
    const all = [0, 1, 2].flatMap((k) => Array.from({ length: 3 }, (_, q) => (q === day ? w(kg, k * 3 + q) : { ...w(kg, k * 3 + q), day: q, items: [] })));
    const fill = Array.from({ length: day }, (_, q) => ({ ...w(kg, 20 + q), day: q, items: [] }));
    return planSession(adult, p, [...all, ...fill], 'full').find((i) => i.card === 'bench-press')!.target.kg;
  };
  expect(next(20)).toBe(20);
  expect(next(15)).toBe(15);
});

it('второй круг программы продолжает с веса седьмой недели, а не первой', () => {
  const p = plan('gym-int-4', [0, 1, 3, 4]);
  const all: Workout[] = [];
  while (!position(p, all).finished) all.push(run(adult, p, all, T0 + all.length * 2 * DAY_MS, 'hi', 2));
  const again: Plan = { ...p, runId: 'r2' };
  const first = planSession(adult, again, all, 'full').filter((i) => hasKg(META[i.card].load) && META[i.card].load !== 'assist' && META[i.card].start);
  expect(first.length).toBeGreaterThan(0);
  for (const i of first) {
    const kg = (week: number) => all.find((w) => w.week === week && w.day === 0)!.items.find((x) => x.card === i.card)!.sets.at(-1)!.kg;
    expect(kg(7), i.card).toBeGreaterThan(kg(1));
    expect(i.target.kg, i.card).toBeGreaterThanOrEqual(kg(7));
  }
});

it('следующая программа начинается не легче, чем позволяет сила седьмой недели', () => {
  const p = plan('gym-int-4', [0, 1, 3, 4]);
  const all: Workout[] = [];
  while (!position(p, all).finished) all.push(run(adult, p, all, T0 + all.length * 2 * DAY_MS, 'hi', 2));
  const next: Plan = { ...plan('gym-adv-5', [0, 1, 2, 4, 5]), runId: 'r2' };
  let seen = 0;
  for (let day = 0; day < 5; day++) {
    const fill = Array.from({ length: day }, (_, q) => ({ ...all[0], id: `f${q}`, runId: 'r2', programId: 'gym-adv-5', day: q, week: 1, items: [], endedAt: all.at(-1)!.endedAt + q + 1 }));
    for (const i of planSession(adult, next, [...all, ...fill], 'full')) {
      if (META[i.card].load !== 'bar' && META[i.card].load !== 'machine') continue;
      const w7 = all.filter((w) => w.week === 7).flatMap((w) => w.items).filter((x) => x.card === i.card).at(-1);
      if (!w7) continue;
      seen++;
      const max = (kg: number, reps: number) => kg * (1 + reps / 30);
      expect(max(i.target.kg, i.rx.hi + i.rx.reserve[0]), i.card).toBeGreaterThan(max(w7.sets.at(-1)!.kg, w7.rx.hi) * 0.93);
    }
  }
  expect(seen).toBeGreaterThan(3);
});
