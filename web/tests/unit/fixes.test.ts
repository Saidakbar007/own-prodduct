import { EX, questions } from '@baza/brain';
import { beforeEach, describe, expect, it } from 'vitest';
import { brainOf, cardOf } from '../../src/content/baza';
import { matcher } from '../../src/content/find';
import { exercise, visibleCards } from '../../src/content/kb';
import * as brain from '../../src/domain/brain';
import { trends } from '../../src/domain/progress';
import { oddSet, position, withDays } from '../../src/domain/session';
import { EMPTY, getState, parseState, removeWorkout, setState } from '../../src/domain/store';
import type { ItemLog, OwnProgram, State, Workout } from '../../src/domain/types';
import { parts } from '../../src/ui/router';
import { history } from '../e2e/fixture';

const DAY = 86_400_000;
const T0 = new Date(2027, 0, 4, 12).getTime();
const ADULT = {
  goal: 'mass', sex: 'm', age: 28, height_cm: 180, weight_kg: 80, limitations: ['none'], experience: 'inter', layoff: 'none', place: 'gym',
  equipment: questions.PRESETS.gym, known: {}, targets: {}, max_pullups: 8, max_pushups: 30, sleep_h: 8, stress: 2, meals: 3, job_load: 2, db_max: 40, bar_jump: 2.5,
  sport_days: 0, days: [0, 2, 4], session_min: 90, priorities: ['none'], style: 'any',
};
const PRE = { sleep_h: 8, meals: 3, last_meal_h: 2, energy: 4, sore: ['none'], activity: 'none', stress: 2, pain: 0, alarm: 'none' };
const base = (raw: object = {}): State => {
  const a = { ...ADULT, ...raw };
  const r = brain.saveAnswers(brain.emptyBrain(T0), a, false, T0);
  expect(r.errors).toEqual({});
  return { ...EMPTY, profile: { age: a.age < 18 ? '14-17' : '18+', goal: 'muscle', place: 'зал', level: 'средний', hadBreak: false, strength: null, access: 'program' }, brain: r.brain };
};
const it3 = (ex: string, kg: number | null, lo = 8, hi = 10) => ({ ex, sets: 3, lo, hi, rest: 120, kg });
const SPEC: OwnProgram = { name: 'Моя', days: [
  { name: 'А', items: [it3('bench', 60), it3('bb_row', 50), it3('pushup', null, 10, 12)] },
  { name: 'Б', items: [it3('squat', 80), it3('leg_curl', 30)] },
  { name: 'В', items: [it3('press', 40), it3('deadlift', 90)] },
] };
const own = (raw: object = {}) => { const s = base(raw); return { ...s, ...brain.startOwn(s, s.brain!, SPEC, '18:30', T0) }; };
type Change = (i: ItemLog) => ItemLog;
const same: Change = (i) => i;
function train(s: State, now: number, f: Change = same): State {
  let x: State = { ...s, ...brain.day(s, now).patch };
  x = { ...x, ...brain.startWorkout(x, PRE, now) };
  const w: Workout = { ...x.active!.workout, endedAt: now + 3_600_000, items: x.active!.workout.items.map((i) => f({ ...i, sets: i.sets.map((q) => ({ ...q, kg: i.loaded ? q.kg || 20 : 0, reps: i.rx.hi, done: true, rir: 2 })) })) };
  return { ...x, ...brain.finishWorkout(x, w, '') };
}
const item = (s: State, ex: string) => s.brain!.client.state!.sessions.flatMap((q) => q.items).find((i) => i.ex === ex)!;
const run = (s: State, n: number, from = 0) => { for (let i = 0; i < n; i++) s = train(s, T0 + (Math.floor((from + i) / 3) * 7 + [0, 2, 4][(from + i) % 3]) * DAY); return s; };

describe('своя программа продолжается после правки', () => {
  it('набранные веса, недели и блины остаются, новый вес человека сильнее', () => {
    const s = run(own(), 7);
    const w = item(s, 'bench').w!;
    expect(w).toBeGreaterThan(60);
    const spec = brain.ownNow(s.brain)!;
    expect(spec.days[0].items[0].kg).toBe(w);
    const next: OwnProgram = { ...spec, days: spec.days.map((d, k) => (k ? d : { ...d, items: [{ ...d.items[0], rest: 150 }, { ...d.items[1], kg: 40 }, it3('curl_db', 10)] })) };
    const e = { ...s, ...brain.startOwn(s, s.brain!, next, '19:00', T0 + 20 * DAY) };
    expect(item(e, 'bench')).toMatchObject({ w, rest: 150, e1: item(s, 'bench').e1, n: item(s, 'bench').n });
    expect(item(e, 'bb_row').w).toBe(40);
    expect(item(e, 'squat').w).toBe(item(s, 'squat').w);
    expect(e.plan).toMatchObject({ runId: s.plan!.runId, time: '19:00' });
    expect(position(e.plan!, e.workouts)).toEqual(position(s.plan!, s.workouts));
    expect(e.brain!.client.state).toMatchObject({ pos: 7, done: 7 });
    expect(parseState(JSON.stringify(e))).not.toBeNull();
  });
  it('сама не меняет упражнения, подходы и отдых', () => {
    let s = own();
    const shape = (x: State) => x.brain!.client.state!.sessions.map((q) => q.items.map((i) => [i.ex, i.sets, i.rest]));
    const was = shape(s);
    s = run(s, 24);
    expect(shape(s)).toEqual(was);
    // Недоборы тоже не меняют.
    for (let i = 0; i < 9; i++) s = train(s, T0 + (60 + i * 2) * DAY, (x) => ({ ...x, sets: x.sets.map((q) => ({ ...q, reps: 3 })) }));
    expect(shape(s)).toEqual(was);
  });
  it('меньше дней: сделанные недели остаются сделанными', () => {
    const s = run(own(), 12);
    const p = position(s.plan!, s.workouts);
    expect(p).toMatchObject({ done: 12, week: 5, total: 36 });
    const q = position(withDays(s.plan!, [0, 3], s.workouts), s.workouts);
    expect(q).toMatchObject({ done: 12, week: 5, total: 12 + 8 * 2 });
    const back = position(withDays(withDays(s.plan!, [0, 3], s.workouts), [0, 2, 4], s.workouts), s.workouts);
    expect(back).toEqual(p);
  });
});

describe('удаление и исправление записи', () => {
  beforeEach(() => setState(EMPTY));
  const tenfold: Change = (i) => (i.card === 'bench-press' ? { ...i, sets: i.sets.map((q) => ({ ...q, kg: 300 })) } : i);
  it('последняя: вес, день и счёт как до неё', () => {
    const a = run(own(), 3);
    const b = train(a, T0 + 7 * DAY, tenfold);
    expect(item(b, 'bench').w).toBeGreaterThan(200);
    setState(b);
    removeWorkout(b.workouts.at(-1)!.id);
    const c = getState();
    expect(c.brain!.client.state).toEqual({ ...a.brain!.client.state!, last: a.brain!.client.state!.last });
    expect(c.workouts).toHaveLength(3);
  });
  it('не последняя: возвращаем только то, что потом не тренировали', () => {
    const a = run(own(), 3);
    const b = train(train(a, T0 + 7 * DAY, tenfold), T0 + 9 * DAY);
    setState(b);
    removeWorkout(b.workouts.at(-2)!.id);
    expect(item(getState(), 'bench').w).toBe(item(a, 'bench').w);
    expect(item(getState(), 'squat').w).toBe(item(b, 'squat').w);
    expect(getState().brain!.client.state).toMatchObject({ pos: 5, done: 4 });
  });
  it('последнюю можно открыть снова, исправить и посчитать заново', () => {
    const a = run(own(), 3);
    const good = train(a, T0 + 7 * DAY);
    const bad = train(a, T0 + 7 * DAY, tenfold);
    const w = bad.workouts.at(-1)!;
    expect(brain.canReopen(bad, w)).toBe(true);
    const open = { ...bad, ...brain.reopenWorkout(bad, w) };
    expect(open.workouts).toHaveLength(3);
    expect(parseState(JSON.stringify(open))).not.toBeNull();
    const fixed = { ...open.active!.workout, endedAt: w.endedAt, items: good.workouts.at(-1)!.items };
    const done = { ...open, ...brain.finishWorkout(open, fixed, '') };
    expect(item(done, 'bench')).toEqual(item(good, 'bench'));
    expect(position(done.plan!, done.workouts).done).toBe(4);
  });
  it('боль не теряется, если упражнение потом заменили', () => {
    let s = own();
    const hurt = () => {
      s = { ...s, ...brain.startWorkout(s, PRE, T0 + s.workouts.length * 2 * DAY) };
      const n = s.active!.workout.items.findIndex((i) => i.card === 'bench-press');
      if (n < 0) return false;
      s.active!.workout.items[n].pain = 8;
      s = { ...s, ...brain.swapNow(s, n, 'chest-machine', false, T0) };
      const w = { ...s.active!.workout, endedAt: T0 + s.workouts.length * 2 * DAY + 1, items: s.active!.workout.items.map((i) => ({ ...i, sets: i.sets.map((q) => ({ ...q, kg: 30, done: true, rir: 2 })) })) };
      s = { ...s, ...brain.finishWorkout(s, w, '') };
      return true;
    };
    expect(hurt()).toBe(true);
    expect(item(s, 'bench').pains).toBe(1);
    s = train(train(s, T0 + 2 * DAY), T0 + 4 * DAY);
    hurt();
    expect(item(s, 'bench')).toBeUndefined();
    expect(s.brain!.client.state!.banned).toContain('bench');
  });
  it('отмена тренировки откатывает и замену до конца программы', () => {
    const s = own();
    let x: State = { ...s, ...brain.startWorkout(s, PRE, T0) };
    x = { ...x, ...brain.swapNow(x, 0, 'chest-machine', true, T0) };
    x = { ...x, ...brain.cancelWorkout(x) };
    expect(item(x, 'bench')).toEqual(item(s, 'bench'));
  });
});

describe('числа и подписи', () => {
  const log = (card: string, hi = 10): ItemLog => ({ slot: card, card, skipped: false, sets: [], rx: { sets: 3, lo: 8, hi, unit: 'reps', per: '', reserve: [2, 2], rest: 90 } });
  it('о странном весе спрашиваем, обычный рост не трогаем', () => {
    const q = (kg: number, usual: number | null, reps = 8) => oddSet(log('bench-press'), { kg, reps }, usual);
    expect(q(500, 80)).toContain('Обычно около 80');
    expect(q(500, null)).toContain('500');
    expect(q(8, 80)).not.toBe('');
    expect(q(80, 80, 800)).not.toBe('');
    for (const [kg, u] of [[85, 80], [60, 80], [20, 10], [100, null], [22.5, 20]] as [number, number | null][]) expect(q(kg, u), `${kg}/${u}`).toBe('');
  });
  it('облегчённая тренировка не выглядит падением', () => {
    const w = (id: string, kg: number, easy?: boolean): Workout => ({ id, runId: 'r', programId: 'own', day: 0, week: 1, kind: 'full', startedAt: 1, endedAt: 1, ...(easy && { easy }), items: [{ ...log('bench-press'), sets: [{ kg, reps: 8, done: true, rir: 2 }] }] });
    expect(trends([w('a', 60), w('b', 65), w('c', 50, true)])[0].points).toEqual([60, 65]);
  });
  it('битый адрес открывает главный экран', () => { expect(parts('sphere/%E0%A4%A')).toEqual([]); expect(parts('card/plank')).toEqual(['card', 'plank']); });
});

describe('поиск упражнений', () => {
  const ids = visibleCards(false).filter((c) => c.type === 'exercise').map((c) => c.id);
  const find = (q: string) => ids.filter(matcher(q)).map((id) => exercise(id).title);
  it.each([
    ['штанга', 'Жим штанги лёжа'], ['жим гантели', 'Жим гантелей лёжа'], ['беговая дорожка', 'Ходьба в горку на дорожке'], ['гребля', 'Гребной тренажёр, интервал'],
    ['трапеция', 'Шраги со штангой'], ['турник', 'Вис на турнике'], ['подтягивания', 'Подтягивания'], ['присид', 'Гоблет-присед'], ['бицэпс', 'Сгибания рук с гантелями'], ['хамер тяга', 'Нижняя тяга в хаммере'],
  ])('«%s» находит нужное', (q, title) => { const r = find(q); expect(r.length, r.join()).toBeGreaterThan(0); expect(r.some((t) => t.includes(title.split(' ')[0])), r.slice(0, 9).join()).toBe(true); });
  it('бессмыслица не находит ничего', () => expect(find('щщщщщщ')).toEqual([]));
});

describe('анкета и возраст', () => {
  const teen = (raw: object = {}) => base({ age: 15, ...raw });
  it('подростку не ставят то, что он столько раз не сделает', () => {
    for (const place of ['gym', 'home', 'outdoor']) for (const max of [0, 5, 12]) {
      const s = teen({ place, equipment: place === 'gym' ? questions.PRESETS.gym : ['pullup_bar', 'dip_bars'], max_pullups: max, max_pushups: max });
      for (const o of brain.options(s.brain!).options) for (const i of o.sessions.flatMap((q) => q.items)) {
        const e = EX[i.ex];
        expect(e.unit === 'sec' || e.hi >= 10, e.name).toBe(true);
        expect(e.need === '' || !e.need, `${e.name} ${max}`).toBe(true);
      }
    }
  });
  it('подборка для подростка не пустеет', () => {
    for (const place of ['gym', 'home', 'outdoor', 'mixed']) expect(brain.options(teen({ place, equipment: place === 'gym' || place === 'mixed' ? questions.PRESETS.gym : ['none'], max_pullups: 0, max_pushups: 5 }).brain!).options.length, place).toBeGreaterThan(0);
  });
  it('подростку закрыты карточки с нормами для взрослых', () => {
    for (const c of visibleCards(true)) if (c.type === 'exercise') { const e = brainOf(c.id); expect(e ? e.load !== 'barbell' : c.level_from === 'новичок', c.id).toBe(true); }
  });
  it('слабому жиму не дают пустой гриф', () => {
    const o = brain.options(base({ sex: 'f', weight_kg: 50, height_cm: 165, experience: 'novice', known: { bench: { w: 17, r: 1 } } }).brain!).options;
    expect(o.length).toBeGreaterThan(0);
    const bars = o.flatMap((x) => x.sessions.flatMap((q) => q.items)).filter((i) => EX[i.ex].load === 'barbell' && ['hpress', 'ipress', 'vpress'].includes(EX[i.ex].slot));
    expect(bars.map((i) => i.ex)).toEqual([]);
  });
  it('повторы без веса не мешают, максимумы переживают переезд домой', () => {
    const s = base({ known: { bench: { w: 100, r: 1 }, squat: { r: 5 } } });
    expect(s.brain!.client.profile!.known).toEqual({ bench: { w: 100, r: 1 } });
    const r = brain.saveAnswers(s.brain!, { ...ADULT, place: 'home', equipment: ['none'], known: {} }, false, T0);
    expect(r.errors).toEqual({});
    expect(r.brain.client.profile!.known).toEqual({ bench: { w: 100, r: 1 } });
  });
});

describe('копия и память', () => {
  const s = history({ count: 3 });
  const load = (p: object) => parseState(JSON.stringify({ ...s, ...p }));
  it('незнакомый стиль заменяем обычным, битые даты и номер упражнения не открываем вслепую', () => {
    expect(load({ look: { color: 'pink', mode: 1 } })?.look).toEqual(EMPTY.look);
    expect(load({ body: [{ day: 'вчера', kg: 80 }] })).toBeNull();
    const w = { ...s.workouts[0], endedAt: 0 };
    expect(load({ active: { workout: w, index: 99, rest: null } })?.active?.index).toBe(0);
    expect(load({ active: { workout: { ...w, items: [] }, index: 0, rest: null } })).toBeNull();
  });
});
void cardOf;
