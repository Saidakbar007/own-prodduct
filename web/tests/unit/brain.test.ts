import { EX, PROGRAMS, questions } from '@baza/brain';
import { describe, expect, it } from 'vitest';
import { MACHINES } from '../../src/content/machines';
import { BAZA_CARDS, brainOf, cardOf, teenExercise } from '../../src/content/baza';
import { META } from '../../src/content/exerciseMeta';
import { card as anyCard, EXERCISE_COUNT, visibleCards } from '../../src/content/kb';
import * as brain from '../../src/domain/brain';
import { setGoal, tryGoal, viewGoals } from '../../src/domain/goals';
import { OWN } from '../../src/domain/programs';
import { EMPTY, getState, parseState, removeWorkout, setState } from '../../src/domain/store';
import type { Profile, State, Workout } from '../../src/domain/types';
import { history } from '../e2e/fixture';

const DAY = 86_400_000;
const T0 = new Date(2027, 0, 4, 12).getTime(); // понедельник
const ADULT = {
  goal: 'mass', sex: 'm', age: 28, height_cm: 180, weight_kg: 80, limitations: ['none'], experience: 'inter', layoff: 'none', place: 'gym',
  equipment: questions.PRESETS.gym, known: { bench: { w: 100, r: 1 } }, targets: {}, max_pullups: 8, max_pushups: 30, sleep_h: 8, stress: 2, meals: 3, job_load: 2, db_max: 40, bar_jump: 2.5,
  sport_days: 0, days: [0, 2, 4], session_min: 60, priorities: ['none'], style: 'any',
};
const profile = (age: Profile['age']): Profile => ({ age, goal: 'muscle', place: 'зал', level: 'средний', hadBreak: false, strength: null, access: 'program' });
const GOOD = { sleep_h: 8, meals: 3, last_meal_h: 2, energy: 4, sore: ['none'], activity: 'none', stress: 2, pain: 0, alarm: 'none' };

function begin(raw: object, careful = false, program?: string, from: Partial<State> = {}): State {
  const r = brain.saveAnswers(brain.emptyBrain(T0), { ...ADULT, ...raw }, careful, T0);
  expect(r.errors).toEqual({});
  const s: State = { ...EMPTY, profile: profile((raw as { age?: number }).age! < 18 ? '14-17' : '18+'), ...from, brain: r.brain };
  return { ...s, ...brain.startProgram(s, r.brain, program ?? brain.options(r.brain).options[0].id, '18:30', T0) };
}
/** Все подходы сделаны по верху, запас rir. */
function train(s: State, now: number, o: { pain?: Record<string, number>; kg?: number; comment?: string; rir?: number } = {}): [State, Workout] {
  let x: State = { ...s, ...brain.day(s, now).patch };
  x = { ...x, ...brain.startWorkout(x, GOOD, now) };
  const w: Workout = {
    ...x.active!.workout, endedAt: now + 3_600_000,
    items: x.active!.workout.items.map((i) => (o.pain?.[i.card] !== undefined ? { ...i, pain: o.pain[i.card], skipped: true }
      : { ...i, sets: i.sets.map((q) => ({ ...q, kg: i.loaded ? q.kg || o.kg || 10 : 0, reps: i.rx.hi, done: true, rir: o.rir ?? 2 })) })),
  };
  x = { ...x, ...brain.finishWorkout(x, w, o.comment ?? '') };
  return [x, w];
}
const items = (s: State) => s.brain!.client.state!.sessions.flatMap((q) => q.items);

describe('упражнения из базы', () => {
  it('у каждого есть карточка, мышцы и обратная связь, повторов нет', () => {
    const cards = Object.keys(EX).map(cardOf);
    expect(new Set(cards).size).toBe(280 + MACHINES.length);
    for (const ex of Object.keys(EX)) {
      const id = cardOf(ex);
      expect(brainOf(id)?.id).toBe(ex);
      expect(anyCard(id), id).toBeTruthy();
      expect(META[id].parts.length, id).toBeGreaterThan(0);
    }
    const names = visibleCards(false).filter((c) => c.type === 'exercise').map((c) => c.title.toLowerCase());
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
    expect(BAZA_CARDS.every((c) => c.status === 'draft')).toBe(true);
  });
});

describe('тренажёры, которых нет в пакете', () => {
  const picked = (p: object, careful = false) => brain.ownChoice(begin(p, careful).brain!.client.profile!).map((e) => e.id);
  it('всего 365 упражнений базы и тренажёров', () => expect(Object.keys(EX).length).toBe(365));
  it('на экране «Сегодня» и в каталоге одно число', () => expect(visibleCards(false).filter((c) => c.type === 'exercise')).toHaveLength(EXERCISE_COUNT));
  it('в зале видны все, даже если их не отметили в анкете; дома не видны', () => {
    const all = picked({ equipment: ['dumbbells'] });
    for (const m of MACHINES) expect(all, m.id).toContain(m.id);
    for (const id of ['hack', 'assist_pull', 'smith_squat', 'pec_deck', 'pulldown']) expect(all).toContain(id);
    expect(picked({ place: 'home', equipment: ['dumbbells'] }).filter((id) => MACHINES.some((m) => m.id === id))).toEqual([]);
  });
  it('больное место и щадящий режим убирают лишнее', () => {
    expect(picked({ limitations: ['knee'] })).not.toContain('pendulum');
    const soft = picked({}, true);
    for (const id of ['abs_machine', 'torso_machine', 'chop_low', 'tbar_stand', 'lever_deadlift']) expect(soft).not.toContain(id);
  });
  it('сами в готовые программы не попадают', () => {
    const b = begin({}).brain!;
    for (const p of PROGRAMS) for (const s of brain.catalogProgram(b, p.id).sessions) for (const i of s.items) expect(MACHINES.some((m) => m.id === i.ex)).toBe(false);
  });
  it('в своей программе вес растёт, программа открывается заново', () => {
    let s = begin({ equipment: ['dumbbells'] });
    const at = (ex: string, kg: number) => ({ ex, sets: 3, lo: 8, hi: 12, rest: 120, kg });
    s = { ...s, ...brain.startOwn(s, s.brain!, { name: 'Х', days: [{ name: 'А', items: [at('hs_bench', 60), at('hs_low_row', 50), at('hack', 80)] }] }, '19:00', T0) };
    expect(s.brain!.client.profile!.equipment).toContain('hack');
    for (let n = 0; n < 5; n++) [s] = train(s, T0 + n * 3 * DAY, { rir: 3 });
    expect(items(s).map((i) => i.ex)).toEqual(['hs_bench', 'hs_low_row', 'hack']);
    expect(items(s)[0].w).toBeGreaterThan(60);
    expect(parseState(JSON.stringify(s))).not.toBeNull();
    expect(brain.day(s, T0 + 20 * DAY).home.plan!.items).toHaveLength(3);
  });
  it('занятый тренажёр меняется на хаммер и обратно', () => {
    let s = begin({});
    s = { ...s, ...brain.startOwn(s, s.brain!, { name: 'Х', days: [{ name: 'А', items: [{ ex: 'bench', sets: 3, lo: 6, hi: 8, rest: 120, kg: 80 }] }] }, '19:00', T0) };
    s = { ...s, ...brain.startWorkout(s, GOOD, T0) };
    expect(brain.swapList(s, s.active!.workout.items[0])).toContain('hs_bench');
    s = { ...s, ...brain.swapNow(s, 0, 'hs_bench', false, T0) };
    expect(s.active!.workout.items[0]).toMatchObject({ card: 'hs_bench', loaded: true });
    s = { ...s, ...brain.swapNow(s, 0, 'db-bench', false, T0) };
    expect(s.active!.workout.items[0].card).toBe('db-bench');
    const back = { ...s, ...brain.cancelWorkout(s) };
    expect(items(back)[0].ex).toBe('bench');
  });
});

describe('подбор и старт', () => {
  it('каждая программа из базы открывается и начинается, если подходит', () => {
    const b = brain.saveAnswers(brain.emptyBrain(T0), ADULT, false, T0).brain;
    for (const p of PROGRAMS) expect(brain.catalogProgram(b, p.id).sessions.length, p.id).toBeGreaterThan(0);
    expect(brain.options(b).options.length).toBeGreaterThan(5);
  });
  it('максимум из анкеты сразу даёт рабочий вес', () => {
    const bench = items(begin({})).find((i) => i.ex === 'bench');
    if (bench) expect(bench.w).toBeGreaterThan(50);
  });
  it('веса из старых записей переходят в новую программу', () => {
    const old = history({ count: 6, ago: 1 });
    const shift = T0 - Date.now();
    const workouts = old.workouts.map((w) => ({ ...w, startedAt: w.startedAt + shift, endedAt: w.endedAt + shift, items: w.items.map((i) => ({ ...i, sets: i.sets.map((q) => ({ ...q, kg: q.kg ? 60 : 0 })) })) }));
    const s = begin({ known: {} }, false, undefined, { workouts });
    const seen = new Set(workouts.flatMap((w) => w.items).filter((i) => i.sets.some((q) => q.kg > 0)).map((i) => i.card));
    const same = items(s).filter((i) => seen.has(cardOf(i.ex)) && META[cardOf(i.ex)].load !== 'assist');
    expect(same.length).toBeGreaterThan(0);
    expect(same.every((i) => i.w)).toBe(true);
    expect(s.workouts).toHaveLength(6);
  });
  it('болезнь не записывается: хранится один и тот же щадящий режим', () => {
    const s = begin({}, true);
    const flags = s.brain!.client.profile!.health_flags;
    expect(flags).toHaveLength(5);
    expect(flags).not.toContain('hernia');
    expect(flags).not.toContain('pregnancy');
    expect(JSON.stringify(brain.explain(brain.catalogProgram(s.brain!, s.plan!.programId).explain))).not.toMatch(/диабет|гипертон/i);
  });
});

describe('тренировки', () => {
  it('вес растёт после верха диапазона, запись видна в обычной истории', () => {
    let s = begin({});
    const before = Object.fromEntries(items(s).map((i) => [i.key, i.w]));
    for (let n = 0; n < 6; n++) {
      [s] = train(s, T0 + [0, 2, 4, 7, 9, 11][n] * DAY, { rir: 3 });
      expect(parseState(JSON.stringify(s)), `после ${n + 1}`).not.toBeNull();
    }
    expect(s.workouts).toHaveLength(6);
    expect(items(s).some((i) => i.w && before[i.key] && i.w > before[i.key]!)).toBe(true);
    expect(brain.resultOf(s, s.workouts[5])?.decisions.length).toBeGreaterThan(0);
    setState(s);
    removeWorkout(s.workouts[5].id);
    const less = getState();
    setState(EMPTY);
    expect(less.brain!.client.workouts).toHaveLength(5);
    expect(less.workouts).toHaveLength(5);
    expect(parseState(JSON.stringify(less))).not.toBeNull();
  });
  it('в первый день с незнакомым весом можно остановиться из-за боли', () => {
    const s = begin({ known: {} });
    const first = s.brain!.client.state!.sessions[0].items[0];
    const [next] = train(s, T0, { pain: { [cardOf(first.ex)]: 8 } });
    expect(items(next).find((i) => i.key === first.key)).toMatchObject({ e1: first.e1, best: first.best, pains: 1 });
  });
  it('после тренировки боль, болезнь и текст стёрты', () => {
    let s = begin({});
    s = { ...s, ...brain.startWorkout(s, { ...GOOD, pain: 3, sore: ['legs'] }, T0) };
    const w = { ...s.active!.workout, endedAt: T0 + 1e6, items: s.active!.workout.items.map((i) => ({ ...i, sets: i.sets.map((q) => ({ ...q, kg: q.kg || 10, done: true })) })) };
    s = { ...s, ...brain.finishWorkout(s, w, 'секретная фраза про колено') };
    expect(JSON.stringify(s)).not.toContain('секретная');
    expect(s.brain!.client.workouts[0].pre).toMatchObject({ pain: 0, sore: [], alarm: 'none' });
  });
  it('сильная боль до первого подхода учитывается, повторная меняет упражнение', () => {
    let s = begin({});
    const day0 = s.brain!.client.state!.sessions[0].items[0];
    const card = cardOf(day0.ex);
    for (let n = 0; n < 12 && items(s).some((i) => i.key === day0.key && i.ex === day0.ex); n++) [s] = train(s, T0 + n * 2 * DAY, { pain: { [card]: 8 } });
    expect(s.brain!.client.state!.banned).toContain(day0.ex);
    expect({ ...s, ...brain.unban(s, day0.ex) }.brain!.client.state!.banned).not.toContain(day0.ex);
  });
  it('замена на сегодня возвращается, замена до конца остаётся, отмена всё откатывает', () => {
    for (const keep of [false, true]) {
      let s = begin({});
      s = { ...s, ...brain.startWorkout(s, GOOD, T0) };
      const it0 = s.active!.workout.items[0];
      const to = brain.swapList(s, it0)[0];
      s = { ...s, ...brain.swapNow(s, 0, to, keep, T0) };
      expect(s.active!.workout.items[0].card).toBe(to);
      expect(parseState(JSON.stringify(s))).not.toBeNull();
      const w = { ...s.active!.workout, endedAt: T0 + 1e6, items: s.active!.workout.items.map((i) => ({ ...i, sets: i.sets.map((q) => ({ ...q, kg: q.kg || 10, done: true })) })) };
      const done = { ...s, ...brain.finishWorkout(s, w, '') };
      expect(cardOf(items(done).find((i) => i.key === it0.key)!.ex)).toBe(keep ? to : it0.card);
      const back = { ...s, ...brain.cancelWorkout(s) };
      expect(back.active).toBeNull();
      expect(back.brain!.client.workouts).toHaveLength(0);
    }
  });
  it('перенос сдвигает ближайшую тренировку', () => {
    const s = begin({});
    const a = brain.day(s, T0).home.upcoming[0].date;
    const b = brain.day({ ...s, ...brain.postpone(s, 1, T0) }, T0).home.upcoming[0].date;
    expect(b > a).toBe(true);
  });
  it('год тренировок помещается в память телефона', () => {
    let s = begin({});
    for (let n = 0; n < 150; n++) {
      const t = T0 + Math.floor(n / 3) * 7 * DAY + (n % 3) * 2 * DAY;
      if (s.brain!.client.state!.proposal) s = { ...s, ...brain.answerProposal(s, n % 2 === 0, t) };
      [s] = train(s, t);
    }
    expect(parseState(JSON.stringify(s))).not.toBeNull();
    expect(JSON.stringify(s).length).toBeLessThan(1_500_000);
  }, 60_000);
});

describe('до 18 лет', () => {
  const teen = { goal: 'health', age: 15, sex: undefined, height_cm: undefined, weight_kg: undefined, experience: 'adv', known: { bench: { w: 100, r: 1 } }, targets: { bench: { w: 120, r: 1 } }, equipment: questions.PRESETS.gym };
  it('пределы держатся три месяца подряд при лучших результатах', () => {
    for (const place of ['gym', 'home', 'outdoor']) {
      let s = begin({ ...teen, place, equipment: place === 'gym' ? questions.PRESETS.gym : place === 'home' ? ['dumbbells', 'bands'] : questions.PRESETS.outdoor });
      expect(s.brain!.client.profile).toMatchObject({ experience: 'novice', known: {}, targets: {} });
      const n = s.plan!.days.length;
      for (let k = 0; k < 36; k++) {
        const [next, w] = train(s, T0 + Math.floor(k / n) * 7 * DAY + (k % n) * 2 * DAY, { rir: 5 });
        for (const i of w.items) {
          expect(i.sets.length).toBeLessThanOrEqual(2);
          expect(teenExercise(brainOf(i.card)!), i.card).toBe(true);
          expect(i.rx.reserve[0]).toBeGreaterThanOrEqual(3);
          if (i.rx.unit === 'reps') { expect(i.rx.lo).toBeGreaterThanOrEqual(10); expect(i.rx.hi).toBeLessThanOrEqual(15); for (const q of i.sets) expect(q.reps).toBeLessThanOrEqual(15); }
        }
        s = next;
        const p = s.brain!.client.state!.proposal;
        if (p) s = { ...s, ...brain.answerProposal(s, true, T0 + Math.floor(k / n) * 7 * DAY + (k % n) * 2 * DAY) };
      }
    }
  }, 60_000);
  it('цели и тяжёлые программы закрыты', () => {
    const s = begin(teen);
    expect(() => setGoal(s, 'bench', { w: 100, r: 1 }, T0)).toThrow();
    expect(brain.catalog(s.brain).find((p) => p.id === '531')?.reason ?? brain.catalog(s.brain).filter((p) => p.reason).length).toBeTruthy();
  });
});

describe('своя программа', () => {
  const spec = { name: 'Моя', days: [
    { name: 'А', items: [{ ex: 'bench', sets: 4, lo: 6, hi: 8, rest: 150, kg: 80 }, { ex: 'pullup', sets: 3, lo: 6, hi: 10, rest: 120, kg: null }] },
    { name: 'Б', items: [{ ex: 'squat', sets: 4, lo: 5, hi: 5, rest: 180, kg: 100 }] },
  ] };
  it('начинается с весами человека и дальше растёт', () => {
    let s = begin({});
    s = { ...s, ...brain.startOwn(s, s.brain!, spec, '19:00', T0) };
    expect(s.plan).toMatchObject({ programId: OWN, time: '19:00' });
    const [next, w] = train(s, T0, { rir: 3 });
    expect(w.items[0]).toMatchObject({ card: cardOf('bench'), loaded: true });
    expect(w.items[0].sets).toHaveLength(4);
    expect(w.items[0].sets[0].kg).toBe(80);
    expect(items(next).find((i) => i.ex === 'bench')!.w).toBeGreaterThan(80);
    expect(parseState(JSON.stringify(next))).not.toBeNull();
    // Ответы поменялись: программа остаётся своей.
    const r = brain.saveAnswers(next.brain!, { ...ADULT, sleep_h: 5 }, false, T0);
    expect(r.brain.client.state!.program).toBe(OWN);
    expect(r.brain.client.state!.sessions[0].items).toHaveLength(2);
  });
  it('предупреждает, когда вес выше указанного максимума', () => {
    const s = begin({});
    expect(brain.ownWarnings({ ...spec, days: [{ name: 'А', items: [{ ...spec.days[0].items[0], kg: 140 }] }] }, s.brain!.client.profile!).join()).toContain('больше, чем ты указал');
  });
});

describe('кому программы закрыты', () => {
  const adult = () => begin({});
  it('до 14 лет и без разрешения врача программа не начинается, прежняя анкета не помогает', () => {
    for (const p of [{ age: 'u14' }, { access: 'health' }, { access: 'cards' }] as Partial<Profile>[]) {
      const s = { ...adult(), profile: { ...profile('18+'), ...p } };
      const b = s.brain!;
      expect(() => brain.startProgram(s, b, 'full3', '19:00', T0)).toThrow();
      expect(() => brain.startOwn(s, b, { name: 'Х', days: [{ name: 'А', items: [{ ex: 'bench', sets: 3, lo: 6, hi: 8, rest: 120, kg: 80 }] }] }, '19:00', T0)).toThrow();
      expect(() => brain.startWorkout(s, GOOD, T0)).toThrow();
      const open = parseState(JSON.stringify(s))!;
      expect([open.plan, open.active, open.brain!.client.state]).toEqual([null, null, null]);
    }
  });
  it('взрослому, который исправил возраст на 16, прежняя программа не остаётся', () => {
    const b = begin({ days: [0, 1, 3, 4] }, false, 'mod_wave').brain!;
    const r = brain.saveAnswers(b, { ...brain.answersOf(b.client.profile!), age: 16 }, false, T0);
    expect(r.errors).toEqual({});
    expect(r.brain.client.state).toBeNull();
  });
});

describe('цели', () => {
  it('ставится, проверяется и убирается', () => {
    let s = begin({});
    s = { ...s, ...setGoal(s, 'bench', { w: 110, r: 1 }, T0) };
    const v = viewGoals(s.brain!.client, T0);
    expect(v.goals[0]).toMatchObject({ lift: 'bench', w: 110 });
    expect(parseState(JSON.stringify(s))).not.toBeNull();
    s = { ...s, ...tryGoal(s, null, T0), ...setGoal(s, 'bench', null, T0) };
    expect(viewGoals(s.brain!.client, T0).goals).toHaveLength(0);
  });
});

describe('старые записи', () => {
  it('без новой базы открываются как раньше, чужое поле не проходит', () => {
    const old = JSON.parse(JSON.stringify(history({ count: 4 })));
    delete old.brain;
    const s = parseState(JSON.stringify(old));
    expect(s?.workouts).toHaveLength(4);
    expect(s?.brain).toBeNull();
    expect(parseState(JSON.stringify({ ...old, brain: { client: {} } }))).toBeNull();
  });
});
