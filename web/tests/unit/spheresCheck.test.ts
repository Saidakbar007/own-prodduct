import { describe, expect, it } from 'vitest';
import { loadPacks, READY } from '../../src/content/spheres';
import { LEGS, META } from '../../src/content/exerciseMeta';
import { emptyBrain, options, saveAnswers } from '../../src/domain/brain';
import { setsText } from '../../src/domain/dates';
import { ASK, clash, examOver } from '../../src/domain/spheres/ask';
import { because, budget, open, placeWeek, plusDays, type Ctx } from '../../src/domain/spheres/engine';
import { EMPTY_LIFE } from '../../src/domain/spheres/person';
import type { Deep, Life, SphereId, SpheresState } from '../../src/domain/spheres/types';
import { person, START } from './people';

/** Замечания полной проверки 29 декабря 2026 года. Номера как в отчёте. */
const packs = await loadPacks(READY);
const make = (life: Partial<Life>, deep: Deep): SpheresState => ({ life: { ...EMPTY_LIFE, ...life }, deep, start: START, runs: [], off: [], today: null, asked: null, topics: [], words: [], nights: [], gauges: [] });
type Answers = Deep['study'] & object;
/** Сто разных людей с одной сферой. */
const people = (id: SphereId, deep: Answers, see: (s: SpheresState, c: Ctx, who: string) => void, n = 100) => {
  for (let i = 0; i < n; i++) { const p = person(i, packs, [id]), c = { ...p.ctx, age: 18 }; see(open(make(p.life, { [id]: deep }), c, START), c, `человек ${i}`); }
};
const share = (id: SphereId, deep: Answers, run: string) => { let k = 0; people(id, deep, (s) => { if (s.runs.some((r) => r.id === run)) k++; }); return k; };

describe('полная проверка 29 декабря', () => {
  it('1, 6: до экзамена повторение каждый день, накануне свой план', () => {
    for (const left of [1, 2, 3, 4, 5, 6, 7]) people('study', { goal: 'exam', how: 'last', date: plusDays(START, left) }, (first, c, who) => {
      let s = first;
      for (let d = 0; d < left; d++) {
        const day = plusDays(START, d), ids = (s = open(s, c, day)).today!.items.map((i) => i.id);
        expect(ids.length, `${who}, осталось ${left - d}`).toBeGreaterThan(0);
        expect(ids.includes('study-last-evening'), `${who}, осталось ${left - d}`).toBe(left - d === 1);
        expect(s.today!.items.reduce((n, i) => n + i.min, 0)).toBeLessThanOrEqual(budget(s.life));
      }
    }, 40);
  });
  it('1б: учёба вторая сфера: подготовка к экзамену всё равно есть каждый день', () => {
    for (const quits of ['much', 'tired', 'forget', null] as const) for (const main of ['money', 'talk', 'calm'] as const) for (const left of [1, 2, 4, 6]) for (let i = 0; i < 12; i++) {
      const p = person(i, packs, ['study']), c = { ...p.ctx, age: 18 };
      let s = make({ ...p.life, quits, main, more: ['study'] }, { study: { goal: 'exam', date: plusDays(START, left) } });
      for (let d = 0; d < left; d++) {
        s = open(s, c, plusDays(START, d));
        const ids = s.today!.items.map((x) => x.id);
        expect(ids.some((x) => x.startsWith('study-')), `${quits} ${main} человек ${i}, осталось ${left - d}: ${ids}`).toBe(true);
        expect(ids.includes('study-last-evening')).toBe(left - d === 1);
      }
    }
  });
  it('2: после экзамена учёба молчит, остальное идёт, новая дата возвращает дела', () => {
    const c: Ctx = { packs, age: 18, train: null }, deep: Deep = { study: { goal: 'exam', date: plusDays(START, 3) }, money: { goal: 'track' } };
    let s = open(make({ main: 'study', more: ['money'] }, deep), c, START);
    s = open(s, c, plusDays(START, 3));
    expect(examOver(s, plusDays(START, 3))).toBe(false);
    s = open(s, c, plusDays(START, 4));
    expect(examOver(s, plusDays(START, 4))).toBe(true);
    const week = placeWeek(s, c, plusDays(START, 4));
    expect(week.some((i) => i.sphere === 'money')).toBe(true);
    expect(week.some((i) => i.sphere === 'study')).toBe(false);
    const next = { ...s, today: null, deep: { ...deep, study: { goal: 'exam', date: plusDays(START, 30) } } };
    expect(placeWeek(open(next, c, plusDays(START, 5)), c, plusDays(START, 5)).some((i) => i.sphere === 'study')).toBe(true);
  });
  it('3: деньги и карьера не пустые, обещавшему одно дело лишнего не добавляем', () => {
    for (const id of ['money', 'career'] as const) for (const g of ASK[id].goals) people(id, { goal: g.v }, (s, c, who) => {
      if (s.life.quits === 'much') expect(s.runs, who).toHaveLength(1);
      else expect(placeWeek(s, c, START).length, `${id} ${g.v} ${who}`).toBeGreaterThanOrEqual(s.life.minutes === 60 ? 4 : s.life.minutes === 30 ? 3 : 2);
    });
  });
  it('3: вторая сфера не ждёт, пока главная заняла лишние места', () => {
    for (let n = 0; n < 300; n++) {
      const p = person(n, packs), c = { ...p.ctx, age: 18 };
      const more = p.life.more.find((x) => packs[x]);
      if (!more || p.life.quits === 'much' || examOver({ life: p.life, deep: p.deep }, plusDays(START, 14))) continue;
      let s = make(p.life, p.deep);
      for (const d of [0, 7, 14]) s = open(s, c, plusDays(START, d));
      expect(s.runs.some((r) => r.sphere === more), `человек ${n}: ${more}`).toBe(true);
    }
  });
  it('4: дома с турником или резинками первой идёт программа, где они нужны', () => {
    const base = { goal: 'mass', sex: 'm', age: 28, height_cm: 180, weight_kg: 80, limitations: ['none'], experience: 'inter', layoff: 'none', place: 'home', known: {}, targets: {}, max_pullups: 8, max_pushups: 30, sleep_h: 8, stress: 2, meals: 3, job_load: 2, sport_days: 0, days: [0, 2, 4], session_min: 60, priorities: ['none'], style: 'any' };
    for (const equipment of [['none', 'pullup_bar'], ['none', 'bands'], ['none', 'pullup_bar', 'bands']]) {
      const r = saveAnswers(emptyBrain(0), { ...base, equipment }, false, 0);
      expect(r.errors).toEqual({});
      const used = options(r.brain).options[0].sessions.flatMap((x) => x.items.map((i) => i.ex));
      expect(used.some((x) => /pull|chin|band|row/.test(x)), `${equipment}: ${used}`).toBe(true);
    }
  });
  it('5, 8: ответ приводит к своему методу', () => {
    expect(share('talk', { goal: 'hard', case: ['critic'] }, 'talk-critic')).toBeGreaterThan(60);
    expect(share('talk', { goal: 'hard', case: ['hurt'] }, 'talk-sorry')).toBeGreaterThan(60);
    expect(share('talk', { goal: 'hard', body: ['snap'] }, 'talk-cool')).toBeGreaterThan(50);
    for (const goal of ['exam', 'focus']) {
      expect(share('study', { goal, distract: ['noise'] }, 'study-no-words')).toBeGreaterThan(60);
      expect(share('study', { goal, distract: ['people'] }, 'study-tell-people')).toBeGreaterThan(60);
    }
  });
  it('8: шум при работе и тихом месте тоже ведёт к тишине', () => {
    for (const home of ['alone', 'family'] as const) for (const minutes of [15, 30, 60] as const) {
      const work = [0, 1, 2, 3, 4].map((day) => ({ day, from: 540, to: 1080, kind: 'work' as const }));
      const s = open(make({ busy: ['work'], blocks: work, ride: { by: 'transit', min: 30, seat: true }, home, quiet: true, minutes, main: 'study', quits: 'forget' }, { study: { goal: 'exam', distract: ['noise'], date: plusDays(START, 20) } }), { packs, age: 18, train: null }, START);
      expect(s.runs.map((r) => r.id), `${home} ${minutes}`).toContain('study-no-words');
    }
  });
  it('7: идея есть и идеи нет ведут к разным планам', () => {
    people('career', { goal: 'own', own: 'idea' }, (s) => expect(s.runs.map((r) => r.id)).not.toContain('career-complaints'));
    expect(share('career', { goal: 'own', own: 'none' }, 'career-complaints')).toBeGreaterThan(50);
  });
  it('11: спорящие ответы замечаем', () => {
    expect(clash(EMPTY_LIFE, { career: { goal: 'grow', exp: 'none' } }, 'career.exp')).toContain('работа уже есть');
    expect(clash(EMPTY_LIFE, { career: { goal: 'first', exp: 'years' } }, 'career.exp')).toContain('Сменить работу');
    expect(clash({ ...EMPTY_LIFE, money: 'debt' }, { money: { goal: 'cushion' } }, 'money.goal')).toContain('долги');
    expect(clash(EMPTY_LIFE, { career: { goal: 'grow', exp: 'years' }, money: { goal: 'cushion' } }, 'career.exp')).toBe('');
  });
  it('12: в объяснении нет «и … и …»', () => {
    for (let n = 0; n < 300; n++) { const p = person(n, packs), s = open(make(p.life, p.deep), p.ctx, START); for (const m of s.runs.map((r) => packs[r.sphere]!.methods.find((x) => x.id === r.id)!)) expect(because(m, s, p.ctx, START), m.id).not.toMatch(/ и (?!резюме).* и /); }
  });
  it('13: подходы словами', () => {
    expect(setsText(4, '8–20').replace(/\u2060/g, '')).toBe('4\u00a0подхода по\u00a08–20');
    expect(setsText(1, 5)).toBe('1\u00a0подход по\u00a05');
  });
  it('ягодицы подсвечены ровно у десяти упражнений', () => {
    expect(Object.values(META).filter((m) => m.parts === LEGS)).toHaveLength(10);
  });
});
