import { EX, PROGRAM } from '@baza/brain';
import { describe, expect, it } from 'vitest';
import { META } from '../../src/content/exerciseMeta';
import * as brain from '../../src/domain/brain';
import { parseState } from '../../src/domain/store';
import type { State } from '../../src/domain/types';
import { bazaHistory, history } from '../e2e/fixture';

const full = bazaHistory({ count: 3 });
const old = history({ count: 3 });
/** Копия с одним испорченным полем. */
function spoil(s: State, path: string, value: unknown): State | null {
  const x = structuredClone(s) as unknown as Record<string, any>;
  const keys = path.split('/');
  const last = keys.pop()!;
  const at = keys.reduce((o, k) => o[k], x);
  if (value === undefined) delete at[last]; else at[last] = value;
  return parseState(JSON.stringify(x));
}

describe('чужая или испорченная копия', () => {
  it('целая копия открывается без изменений', () => {
    for (const s of [full, old]) expect(parseState(JSON.stringify(s))).toEqual(s);
  });
  it.each<[string, unknown]>([
    ['plan/time', '18:30\r\nATTACH:x'], ['plan/time', {}], ['plan/weekBase', 1e300], ['plan/weekBase', 'x'], ['plan/runId', {}], ['plan/days', [9]], ['plan/variants', { a: 'constructor' }],
    ['profile', null], ['profile/age', 'x'], ['profile/access', 'x'], ['profile/strength', {}],
    ['workouts/0/startedAt', 1e300], ['workouts/0/id', {}], ['workouts/0/items/0/card', 'constructor'], ['workouts/0/items/0/rx', {}], ['workouts/0/items/0/sets/0/kg', 1e300],
  ])('%s = %j: копию не открываем', (path, value) => { expect(spoil(old, path, value)).toBeNull(); });
  it.each<[string, unknown]>([
    ['brain/client/state/program', 'constructor'], ['brain/client/state/sessions/0/items/0/ex', 'constructor'], ['brain/client/state/sessions/0/items/0/key', 'constructor'],
    ['brain/client/state/sessions/0/items/0/sets', 1e9], ['brain/client/state/sessions/0/items/0/sets', 0], ['brain/client/workouts/0/plan/items/0/key', 'toString'],
  ])('%s = %j: базу не открываем', (path, value) => { expect(spoil(full, path, value)).toBeNull(); });
  it('мелочи чиним, записи остаются', () => {
    const day = (path: string, v: unknown) => spoil(old, path, v)!.workouts[0].name;
    expect(day('workouts/0/programId', 'x')).toBe('Тренировка');
    expect(day('workouts/0/day', 99)).toBe('Тренировка');
    expect(spoil(full, 'workouts/0/name', {})!.workouts).toHaveLength(3);
    expect(spoil(full, 'brain/client/state/pos', 99)!.brain!.client.state!.pos).toBe(0);
    expect(spoil(full, 'brain/client/state/last', {})!.brain!.client.state!.last).toBeNull();
    expect(spoil(full, 'brain/client/profile/targets', { constructor: { w: 1, r: 1 } })!.brain!.client.profile!.targets).toEqual({});
    expect(spoil(full, 'brain/client/workouts/0/result/decisions', [null, {}])!.brain!.client.workouts[0].result!.decisions).toEqual([]);
  });
  it('лишние поля в память не попадают', () => {
    expect(spoil(old, 'чужое', 'x')).toEqual(old);
    expect(Object.keys(parseState(JSON.stringify(old).replace('{', '{"__proto__":{"a":1},'))!)).not.toContain('__proto__');
  });
  it('встроенные имена не находятся в таблицах', () => {
    for (const t of [META, EX, PROGRAM]) for (const k of ['constructor', 'toString', '__proto__']) expect(t[k]).toBeUndefined();
  });
});

describe('программа подходит человеку', () => {
  const as = (s: State, p: Partial<NonNullable<State['profile']>>) => parseState(JSON.stringify({ ...s, profile: { ...s.profile!, ...p } }))!;
  it('возраст и допуск не сходятся с программой: программу снимаем, записи целы', () => {
    for (const s of [as(full, { age: '14-17' }), as(full, { access: 'health' }), as(old, { access: 'cards' }), as(old, { age: 'u14' }), as(history({ count: 3, programId: 'gym-heavy-3' }), { age: '14-17' })]) {
      expect(s.plan).toBeNull();
      expect(s.active).toBeNull();
      expect(s.workouts).toHaveLength(3);
    }
  });
  it('кто занимается по своей программе, у того она остаётся', () => {
    expect(as(old, { age: '14-17' }).plan).toEqual(old.plan);
    expect(as(history({ count: 1, programId: 'home-4w' }), { age: 'u14' }).plan).not.toBeNull();
    expect(as(history({ count: 1, programId: 'gym-heavy-3' }), {}).plan).not.toBeNull();
    const teen = bazaHistory({ count: 2, age: '14-17', answers: { age: 15, goal: 'health', known: {}, targets: {} } });
    expect(parseState(JSON.stringify(teen))!.plan).toEqual(teen.plan);
  });
  it('до осмотра врача прошлую тренировку заново не открываем', () => {
    const w = full.workouts.at(-1)!;
    expect(brain.canReopen(full, w)).toBe(true);
    const day = '2026-12-27';
    const s: State = { ...full, hurts: [{ place: 'knee', kind: 'stop', since: day, asked: day, worse: false, ours: true, run: null, was: [] }] };
    expect(brain.canReopen(s, w)).toBe(false);
    expect(() => brain.reopenWorkout(s, w)).toThrow('врачу');
  });
});
