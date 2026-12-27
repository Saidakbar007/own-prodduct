import { describe, expect, it } from 'vitest';
import { firstKg } from '../../src/content/exerciseMeta';
import { protect, recover } from '../../src/domain/hurts';
import * as peak from '../../src/domain/peak';
import { parseState } from '../../src/domain/store';
import type { ItemLog, State } from '../../src/domain/types';
import { bazaHistory } from '../e2e/fixture';

const DAY = 86_400_000;
// Понедельник, рекорд в среду через 16 дней.
const MON = new Date(2027, 1, 1, 12).getTime();
const at = (n: number) => new Date(2027, 1, 1 + n, 12).getTime();
const key = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const LIFTS = [{ ex: 'squat', kg: 140, reps: 1, ago: 1, goal: 150 }, { ex: 'bench', kg: 90, reps: 1, ago: 1, goal: 92.5 }, { ex: 'deadlift', kg: 150, reps: 1, ago: 1, goal: null }];
const start = (lifts = LIFTS): State => {
  const s = bazaHistory({ count: 0, answers: { days: [0, 2, 4] } });
  const x = { ...s, plan: { ...s.plan!, days: [0, 2, 4] } };
  return { ...x, ...peak.startPrep(x, key(at(16)), lifts, MON) };
};
type Set = [kg: number, reps: number, rir?: number | null];
/** Тренировка: по умолчанию всё по плану с запасом из плана. */
function train(s: State, n: number, over: Record<string, Set[] | Partial<ItemLog>> = {}, feel?: 'easy' | 'ok' | 'hard'): State {
  const x = { ...s, ...peak.startPeak(s, null, at(n)) };
  const items = x.active!.workout.items.map((i): ItemLog => {
    const o = over[i.card];
    if (Array.isArray(o)) return { ...i, sets: o.map(([kg, reps, rir = null]) => ({ kg, reps, rir, done: true })) };
    const all = { ...i, sets: i.sets.map((q, k) => ({ ...q, kg: q.kg || (i.loaded ? 20 : 0), done: true, rir: k === i.sets.length - 1 ? i.rx.reserve[0] : null })) };
    return o ? { ...all, ...o } : all;
  });
  return { ...x, ...peak.finishPeak(x, { ...x.active!.workout, items, endedAt: at(n) + 3_600_000 }, feel) };
}
const plan = (s: State, n: number) => peak.planAhead(s, at(n));
const lift = (s: State, ex: string) => s.peak!.lifts.find((l) => l.ex === ex)!;
const row = (d: peak.PeakDay, ex: string) => d.items.find((i) => i.ex === ex)!;

describe('подготовка к рекорду', () => {
  it('ведёт от объёма к рекорду: веса растут, подходы падают, перед рекордом отдых', () => {
    const p = plan(start(), 0);
    expect(p.map((d) => [d.left, d.phase])).toEqual([[16, 'build'], [14, 'heavy'], [12, 'heavy'], [9, 'top'], [7, 'top'], [5, 'check'], [2, 'light'], [0, 'record']]);
    // Становая и присед не бывают тяжёлыми в один день.
    for (const d of p.slice(0, 5)) expect(!!row(d, 'squat')?.light).toBe(!!row(d, 'deadlift'));
    expect(p.slice(5).every((d) => d.items.every((i) => i.main))).toBe(true);
    expect(row(p[6], 'deadlift')).toBeUndefined();
    const day = p.at(-1)!;
    expect(row(day, 'squat').tries).toEqual([130, 137.5, 142.5]);
    expect(row(day, 'bench').tries![2]).toBe(92.5);
    expect(JSON.stringify(p)).not.toContain('NaN');
  });

  it('план выполнен: цели и веса прежние', () => {
    const s = train(start(), 0);
    expect(lift(s, 'squat').e1).toBe(140);
    expect(s.peak!.tired).toBe(false);
    expect(s.active).toBeNull();
    expect(s.workouts).toHaveLength(1);
  });

  it('сделал больше плана: оставшиеся веса и попытки растут, но не больше 5% за раз, и просим держаться плана', () => {
    const a = start();
    const s = train(a, 0, { 'back-squat': [[125, 5, 2]] });
    expect(lift(s, 'squat').e1).toBeGreaterThan(140);
    expect(lift(s, 'squat').e1).toBeLessThanOrEqual(147);
    const [was, now] = [plan(a, 3), plan(s, 3)].map((x) => row(x.at(-1)!, 'squat').tries!);
    expect(now[1]).toBeGreaterThan(was[1]);
    expect(s.peak!.last!.notes.map((n) => n.t)).toContain('Дальше держись плана');
  });

  it('борьба и недобор: веса ниже, следующая тренировка короче, дальше план снова полный', () => {
    const a = start();
    const w = row(plan(a, 0)[0], 'squat').light ? 'deadlift' : 'back-squat';
    const ex = w === 'deadlift' ? 'deadlift' : 'squat';
    const kg = row(plan(a, 0)[0], ex).kg;
    const s = train(a, 0, { [w]: [[kg, 5], [kg, 4], [kg, 3, 0]] }, 'hard');
    expect(lift(s, ex).e1).toBeLessThan(lift(a, ex).e1);
    expect(s.peak!.tired).toBe(true);
    const [was, now] = [plan(a, 1), plan(s, 1)];
    const count = (d: peak.PeakDay) => d.items.reduce((n, i) => n + i.sets, 0);
    expect(count(now[0])).toBeLessThan(count(was[0]));
    expect(count(now[1])).toBe(count(was[1]));
    // Следующая прошла хорошо: усталость снята.
    expect(train(s, 2).peak!.tired).toBe(false);
  });

  it('боль: движение уходит из плана, потом проба, потом на 10% легче, потом полный вес', () => {
    let s = start();
    const kg = (n: number) => row(plan(s, n)[0], 'squat');
    s = train(s, 0, { 'back-squat': { pain: 5 } });
    expect(lift(s, 'squat').mode).toBe('test');
    expect(kg(2)).toMatchObject({ kg: 70, sets: 3, reps: 5 });
    s = train(s, 2);
    expect(lift(s, 'squat').mode).toBe('back');
    const before = kg(4).kg;
    s = train(s, 4);
    expect(lift(s, 'squat')).toMatchObject({ mode: 'ok', e1: 140 });
    expect(before).toBeLessThan(140 * 0.85);
  });

  it('берегут поясницу: присед и становая закрыты, жим идёт; прошло, начинаем с пробы', () => {
    let s = start();
    s = { ...s, ...protect(s, 'lower_back', 'new', at(1)) };
    const p = plan(s, 2);
    expect(row(p[0], 'deadlift').off).toBeTruthy();
    expect(row(p[0], 'bench').off).toBeUndefined();
    s = { ...s, ...recover(s, 'lower_back', at(4)) };
    expect(lift(s, 'deadlift').mode).toBe('test');
    expect(row(plan(s, 4)[0], 'deadlift').kg).toBe(75);
  });

  it('день рекорда закрывает подготовку: веса и максимумы переходят в программу, неделя отдыха', () => {
    let s = start();
    for (const n of [0, 2, 4, 7, 9, 11, 14]) s = train(s, n);
    s = train(s, 16, { 'back-squat': [[130, 1], [137.5, 1], [145, 1]] });
    expect(s.peak).toBeNull();
    expect(s.brain!.client.profile!.known.squat).toEqual({ w: 145, r: 1 });
    expect(s.brain!.client.state!.not_before).toBe(key(at(23)));
    expect(peak.recordsOf(s, s.workouts.at(-1)!).find((x) => x.card === 'back-squat')).toMatchObject({ kg: 145, was: 125 });
  });

  it('закрыта подросткам, новичкам, при щадящем плане и на неподходящий день', () => {
    const p = start().brain!.client.profile!;
    expect(peak.peakClosed(p)).toBe('');
    expect(peak.peakClosed({ ...p, age: 16 })).toContain('18');
    expect(peak.peakClosed({ ...p, experience: 'novice' })).toBeTruthy();
    expect(peak.peakClosed({ ...p, health_flags: ['heart'] })).toContain('врач');
    expect(peak.dateProblem(key(MON + 5 * DAY), MON)).toBeTruthy();
    expect(peak.dateProblem(key(MON + 60 * DAY), MON)).toBeTruthy();
  });

  it('сохраняется и открывается; битая подготовка не ломает записи', () => {
    const s = train(start(), 0);
    expect(parseState(JSON.stringify(s))!.peak).toEqual(s.peak);
    expect(parseState(JSON.stringify({ ...s, peak: { ...s.peak, lifts: [{ ex: 'x' }] } }))).toMatchObject({ peak: null });
    const { peak: _p, hurts: _h, ...old } = s;
    expect(parseState(JSON.stringify(old))).toMatchObject({ peak: null, hurts: [] });
  });
});

describe('тренировка раньше срока', () => {
  it('закрывает ближайший день и не повторяется; удалил запись, день вернулся; рекорд не двигается', () => {
    const s = start();
    const first = plan(s, 0)[0].date;
    const a = train(s, 0);
    // Вторник: среду делаем сегодня.
    const b = train(a, 1);
    expect(b.workouts.at(-1)!.peakDay).toBe(plan(a, 1)[0].date);
    expect(plan(b, 1)[0].date > b.workouts.at(-1)!.peakDay!).toBe(true);
    expect(plan(b, 1).map((d) => d.date)).not.toContain(first);
    expect(plan({ ...b, workouts: b.workouts.slice(0, -1) }, 1)[0].date).toBe(b.workouts.at(-1)!.peakDay);
    expect(() => peak.startPeak(s, null, at(15))).toThrow('рано');
  });
});

describe('цифры подготовки для разных людей', () => {
  // Женщина с жимом 45, средний мужчина и сильный мужчина.
  const PEOPLE: [string, number, number, number][] = [['лёгкие веса', 60, 45, 70], ['средние', 140, 90, 150], ['большие', 220, 150, 260]];
  it.each(PEOPLE)('%s: последнее тяжёлое не позже недели, потом легко, попытки по порядку', (_n, squat, bench, pull) => {
    const max: Record<string, number> = { squat, bench, deadlift: pull };
    const days = plan(start(Object.entries(max).map(([ex, kg]) => ({ ex, kg, reps: 1, ago: 1, goal: null as never }))), 0);
    for (const d of days) for (const i of d.items.filter((x) => x.main && !x.off && !x.tries)) {
      const part = i.kg / max[i.ex];
      // Шаг блинов 2,5 кг: на малых весах округление заметнее.
      const slack = 1.25 / max[i.ex] + 1e-6;
      expect(part, `${d.left} ${i.ex}`).toBeLessThanOrEqual((d.left >= 7 || (i.ex === 'bench' && d.left >= 4) ? 0.9 : 0.8) + slack);
    }
    for (const i of days.at(-1)!.items) {
      const [a, b, c] = i.tries!;
      expect(a).toBeLessThan(b);
      expect(b).toBeLessThan(c);
      expect(a / max[i.ex]).toBeLessThanOrEqual(0.95);
      expect(c / max[i.ex]).toBeLessThanOrEqual(1.06);
    }
  });
  it('длинный подход оценивает максимум осторожнее короткого', () => {
    const e1 = (kg: number, reps: number) => lift(start([{ ex: 'squat', kg, reps, ago: 1, goal: null as never }]), 'squat').e1;
    expect(e1(100, 5)).toBeCloseTo(116.7, 1);
    expect(e1(100, 10)).toBeLessThan(133 * 0.98);
  });
});

describe('первый вес, пока своего нет', () => {
  const kg = (age: number, sex: string) => ['bench-press', 'back-squat', 'deadlift', 'overhead-press', 'leg-press', 'lat-pulldown', 'db-bench'].map((id) => firstKg(id, { age, sex }));
  it('зависит от пола и возраста, штанга с пустого грифа', () => {
    expect(kg(30, 'm')).toEqual([20, 20, 40, 20, 40, 25, 8]);
    expect(kg(30, 'f')).toEqual([20, 20, 25, 10, 30, 15, 4]);
    expect(kg(65, 'm')).toEqual([20, 20, 32.5, 20, 30, 20, 6]);
    expect(kg(65, 'f')).toEqual([20, 20, 20, 10, 20, 12.5, 4]);
    expect(Math.max(...kg(15, 'm'))).toBe(10);
  });
});
