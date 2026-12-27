import { EX } from '@baza/brain';
import { beforeEach, describe, expect, it } from 'vitest';
import * as brain from '../../src/domain/brain';
import * as hurts from '../../src/domain/hurts';
import { parseState } from '../../src/domain/store';
import type { HurtPlace, State } from '../../src/domain/types';
import { bazaHistory, GOOD } from '../e2e/fixture';

const NOW = Date.now(), DAY = 86_400_000;
const items = (s: State) => s.brain!.client.state!.sessions.flatMap((x) => x.items);
const hits = (s: State, place: HurtPlace) => items(s).filter((i) => EX[i.ex].avoid.some((x) => x === place));
const on = (s: State, p: Partial<State>): State => ({ ...s, ...p });
/** Одна тренировка: все повторы сделаны, запас rir. */
function train(s: State, now: number, o: { feel?: brain.Feel; rir?: number | null; reps?: number } = {}): State {
  const x = on(on(s, brain.day(s, now).patch), {});
  const y = on(x, brain.startWorkout(x, GOOD, now));
  const w = y.active!.workout;
  return on(y, brain.finishWorkout(y, { ...w, endedAt: now + 3_000_000, items: w.items.map((i) => ({ ...i, sets: i.sets.map((q) => ({ ...q, kg: i.loaded ? q.kg || 20 : 0, reps: o.reps ?? i.rx.hi, done: true, rir: o.rir === undefined ? 2 : o.rir })) })) }, '', o.feel));
}

describe('больное место', () => {
  let s: State;
  beforeEach(() => { s = bazaHistory({ count: 6 }); });

  it.each(hurts.PLACES.filter((x) => x !== 'other'))('%s: нагрузка уходит, дни не пустеют, после «Прошло» прежнее возвращается легче', (place) => {
    const before = hits(s, place);
    const a = on(s, hurts.protect(s, place, 'new', NOW));
    expect(hits(a, place)).toEqual([]);
    expect(a.brain!.client.state!.sessions.every((x) => x.items.length > 0)).toBe(true);
    expect(a.plan!.runId).toBe(s.plan!.runId);
    // Замены названы и стоят в плане, а после возвращения не остаются лишними.
    for (const w of a.hurts[0].was) if (w.to) expect(items(a).map((i) => i.ex)).toContain(w.to);
    if (before.length) expect(a.hurts[0].was.some((w) => w.to)).toBe(true);
    expect(a.hurts[0].was.length).toBeGreaterThanOrEqual(before.length ? 1 : 0);
    expect(parseState(JSON.stringify(a))?.hurts).toEqual(a.hurts);
    const b = on(a, hurts.recover(a, place, NOW + 5 * DAY));
    expect(b.hurts).toEqual([]);
    expect(b.brain!.client.state!.sessions.map((x) => x.items.map((i) => i.ex).sort())).toEqual(s.brain!.client.state!.sessions.map((x) => x.items.map((i) => i.ex).sort()));
    expect(b.brain!.client.profile!.limitations).not.toContain(place);
    for (const i of before) {
      const x = items(b).find((q) => q.key === i.key)!;
      expect(x.ex).toBe(i.ex);
      if (i.w && x.w) { expect(x.w).toBeLessThanOrEqual(i.w); expect(x.w).toBeGreaterThanOrEqual(Math.min(i.w * 0.7, i.w - i.step)); }
    }
  });

  it('два места: общее упражнение возвращается, только когда пройдут оба', () => {
    const both = Object.values(EX).find((e) => items(s).some((i) => i.ex === e.id) && e.avoid.length > 1);
    if (!both) throw new Error('в программе нет упражнения на два места');
    const [p1, p2] = both.avoid as HurtPlace[];
    let x = on(s, hurts.protect(s, p1, 'new', NOW));
    x = on(x, hurts.protect(x, p2, 'new', NOW));
    x = on(x, hurts.recover(x, p1, NOW + 3 * DAY));
    expect(items(x).some((i) => i.ex === both.id)).toBe(false);
    x = on(x, hurts.recover(x, p2, NOW + 6 * DAY));
    expect(items(x).some((i) => i.ex === both.id)).toBe(true);
    expect(x.hurts).toEqual([]);
  });

  it('тревожный признак: тренировка закрыта, пока врач не разрешит, потом место бережём', () => {
    let x = on(s, hurts.protect(s, 'knee', 'stop', NOW));
    expect(() => brain.startWorkout(x, GOOD, NOW)).toThrow('врач');
    // Новая жалоба не снимает запрет.
    x = on(x, hurts.protect(x, 'knee', 'new', NOW));
    expect(hurts.waitsDoctor(x)).toBeTruthy();
    x = on(x, hurts.doctorAllowed(x, 'knee', NOW));
    expect(hurts.waitsDoctor(x)).toBeUndefined();
    expect(hits(x, 'knee')).toEqual([]);
    expect(brain.startWorkout(x, GOOD, NOW).active).toBeTruthy();
  });

  it('не проходит две недели или стало хуже: пора к врачу', () => {
    const x = on(s, hurts.protect(s, 'elbow', 'old', NOW));
    expect(hurts.needsDoctor(x.hurts[0], NOW + 13 * DAY)).toBe(false);
    expect(hurts.needsDoctor(x.hurts[0], NOW + 14 * DAY)).toBe(true);
    const y = on(x, hurts.answerHurt(x, 'elbow', 'worse', NOW + DAY));
    expect(hurts.needsDoctor(y.hurts[0], NOW + DAY)).toBe(true);
    expect(on(y, hurts.answerHurt(y, 'elbow', 'better', NOW + 2 * DAY)).hurts[0].worse).toBe(false);
  });

  it('место, отмеченное в анкете, «Прошло» не снимает', () => {
    const x = bazaHistory({ count: 1, answers: { limitations: ['knee'] } });
    const y = on(x, hurts.protect(x, 'knee', 'old', NOW));
    expect(y.hurts[0].ours).toBe(false);
    expect(on(y, hurts.recover(y, 'knee', NOW)).brain!.client.profile!.limitations).toContain('knee');
  });

  it('удалить тренировку: опасное для места упражнение назад не приходит', () => {
    const x = on(s, hurts.protect(s, 'shoulder', 'new', NOW));
    const b = brain.undoWorkout(x, x.workouts.at(-1)!.id)!;
    expect(hits({ ...x, brain: b }, 'shoulder')).toEqual([]);
  });

  it('узнаёт место в рассказе и не путает с «не болит»', () => {
    expect(hurts.placesIn('присел, заболело колено')).toEqual(['knee']);
    expect(hurts.placesIn('колено не болит, спина ноет')).toEqual(['lower_back']);
    expect(hurts.placesIn('плечи и колени отработал')).toEqual([]);
  });

  it('у подростка замены остаются в его границах', () => {
    const t = bazaHistory({ count: 2, age: '14-17', answers: { age: 16, experience: 'novice', known: {} } });
    const x = on(t, hurts.protect(t, 'knee', 'new', NOW));
    for (const i of items(x)) { expect(i.sets).toBeLessThanOrEqual(2); expect(EX[i.ex]).toBeTruthy(); }
    expect(hits(x, 'knee')).toEqual([]);
  });
});

describe('как прошло в целом', () => {
  it('«слишком тяжело»: без прибавки, второй раз подряд неделя лёгкая', () => {
    const s = bazaHistory({ count: 4 });
    const a = train(s, NOW, { feel: 'hard', rir: 1 });
    const f = brain.forecast(a, a.workouts.at(-1)!);
    expect(f.length).toBeGreaterThan(0);
    expect(f.filter((x) => x.dir === 'up')).toEqual([]);
    expect(brain.cycle(a)).toMatchObject({ light: false, bad: 1 });
    const b = train(a, NOW + 2 * DAY, { feel: 'hard', rir: 1 });
    expect(brain.cycle(b)!.light).toBe(true);
  });

  it('«легко» прибавляет не меньше, чем без ответа', () => {
    const s = bazaHistory({ count: 4 });
    const sum = (x: State) => items(x).reduce((n, i) => n + (i.w ?? 0) * 100 + i.target, 0);
    expect(sum(train(s, NOW, { feel: 'easy', rir: null }))).toBeGreaterThanOrEqual(sum(train(s, NOW, { rir: null })));
  });

  it('не хватило повторов: ничего не растёт', () => {
    const a = train(bazaHistory({ count: 4 }), NOW, { reps: 3, rir: 0 });
    const f = brain.forecast(a, a.workouts.at(-1)!);
    expect(f.filter((x) => x.dir === 'up')).toEqual([]);
  });

  it('позанимался без телефона: тренировка заводится без анкеты готовности', () => {
    const s = bazaHistory({ count: 2 });
    const x = on(on(s, brain.day(s, NOW).patch), {});
    const y = on(x, brain.startLogged(x, NOW));
    expect(y.active!.workout.items.length).toBeGreaterThan(0);
  });
});
