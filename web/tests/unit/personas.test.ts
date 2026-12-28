import { describe, expect, it } from 'vitest';
import { loadPacks } from '../../src/content/spheres';
import { duration } from '../../src/domain/spheres/council';
import { because, events, fill, method, open, placeWeek, plusDays, programOf, whenText, type Ctx } from '../../src/domain/spheres/engine';
import { EMPTY_LIFE } from '../../src/domain/spheres/person';
import type { Block, Deep, Life, SphereId, SpheresState } from '../../src/domain/spheres/types';
import { START } from './people';

/** 14 людей из задания. PRINT=1 печатает их планы, по ним пишется docs/personas.md. */
const packs = await loadPacks(['study', 'money', 'talk', 'calm', 'career', 'character']);
const days = (list: number[], from: number, to: number, kind: Block['kind']) => list.map((day) => ({ day, from: from * 60, to: to * 60, kind }));
const WEEK = [0, 1, 2, 3, 4];
const P: [string, number, Partial<Life>, Deep, Ctx['train']?][] = [
  ['Школьница, 16 лет', 14, { busy: ['school'], blocks: days([0, 1, 2, 3, 4, 5], 8, 13, 'study'), ride: { by: 'walk', min: 15, seat: false }, home: 'parents', quiet: true, peak: 'day', minutes: 30, main: 'study', more: ['talk'], quits: 'bored' }, { study: { goal: 'subject', how: 'reread', distract: ['phone'] }, talk: { goal: 'sure', where: 'class', body: ['blank'] } }],
  ['Студент с работой и экзаменом', 18, { busy: ['uni', 'work'], blocks: [...days(WEEK, 9, 14, 'study'), ...days(WEEK, 16, 21, 'work')], ride: { by: 'transit', min: 40, seat: true }, home: 'dorm', quiet: false, peak: 'morning', minutes: 60, main: 'study', more: ['money'], quits: 'tired' }, { study: { goal: 'exam', date: plusDays(START, 20), how: 'night', exam: 'oral' }, money: { goal: 'track', income: 'salary', leak: ['food'] } }],
  ['Студентка в общежитии', 18, { busy: ['uni'], blocks: days(WEEK, 9, 15, 'study'), ride: { by: 'walk', min: 10, seat: false }, home: 'dorm', quiet: false, peak: 'evening', minutes: 30, main: 'talk', more: ['study'], quits: 'forget' }, { talk: { goal: 'meet', where: 'party', body: ['silent'], who: 'peers' }, study: { goal: 'language', distract: ['people'] } }],
  ['Мать младенца', 18, { busy: ['kids'], ride: { by: 'none', min: 0, seat: false }, home: 'family', quiet: false, money: 'tight', peak: null, bed: 1380, up: 360, minutes: 15, main: 'calm', more: [], quits: 'sudden' }, { calm: { goal: 'shift', care: 'baby', signs: 'no', night: 'woken', tense: ['load'] } }],
  ['Сменный рабочий', 18, { busy: ['shifts'], blocks: days([0, 2, 4, 6], 20, 32, 'work'), ride: { by: 'transit', min: 50, seat: false }, home: 'family', quiet: true, money: 'left', bed: 1410, up: 480, minutes: 30, main: 'calm', more: ['money'], quits: 'tired' }, { calm: { goal: 'shift', care: 'nights', signs: 'no', cup: 'evening' }, money: { goal: 'cushion', income: 'salary', reserve: 'none' } }],
  ['Человек с долгами', 18, { busy: ['work'], blocks: days(WEEK, 9, 18, 'work'), ride: { by: 'transit', min: 30, seat: false }, home: 'family', quiet: true, money: 'debt', peak: 'evening', minutes: 30, main: 'money', more: ['calm'], quits: 'tired' }, { money: { goal: 'debt', income: 'salary', debts: ['bank', 'late'], percent: 'yes', bills: 'all' }, calm: { goal: 'calm', signs: 'no', tense: ['future'] } }],
  ['Безработный, 45 лет', 18, { busy: ['seeking'], ride: { by: 'none', min: 0, seat: false }, home: 'family', quiet: true, money: 'tight', peak: 'morning', minutes: 60, main: 'career', more: ['money'], quits: 'tired' }, { career: { goal: 'change', exp: 'years', stuck: ['silence'], ready: 'none', sent: 'few', seek: 'full', term: 'soon' }, money: { goal: 'uneven', income: 'random', bills: 'most' } }],
  ['Предприниматель', 18, { busy: ['own'], blocks: days([0, 1, 2, 3, 4, 5], 10, 20, 'work'), ride: { by: 'drive', min: 30, seat: true }, home: 'family', quiet: true, money: 'left', peak: 'morning', minutes: 30, main: 'money', more: ['calm'], quits: 'sudden' }, { money: { goal: 'uneven', income: 'random', who: 'me', percent: 'no' }, calm: { goal: 'burn', signs: 'no', late: ['work'], tense: ['load'] } }, { days: [1, 3], time: 450, min: 60 }],
  ['Пенсионер', 18, { busy: ['pension'], ride: { by: 'walk', min: 20, seat: false }, home: 'alone', quiet: true, money: 'tight', bed: 1320, up: 360, peak: 'morning', minutes: 60, main: 'talk', more: ['calm'], quits: 'forget' }, { talk: { goal: 'friends', lost: 'silent', much: 'rare' }, calm: { goal: 'wake', signs: 'yes', night: 'long' } }],
  ['Водитель', 18, { busy: ['work'], blocks: days([0, 1, 2, 3, 4, 5], 7, 19, 'work'), ride: { by: 'drive', min: 45, seat: true }, home: 'family', quiet: true, money: 'tight', bed: 1350, up: 330, peak: null, minutes: 30, main: 'calm', more: ['money'], quits: 'tired' }, { calm: { goal: 'fall', signs: 'no', fall: 'half', late: ['screen'], cup: 'day' }, money: { goal: 'target', term: 'year', leak: ['small'] } }],
  ['15 минут в день', 18, { busy: ['work', 'kids'], blocks: days(WEEK, 9, 18, 'work'), ride: { by: 'transit', min: 20, seat: false }, home: 'family', quiet: false, peak: 'evening', minutes: 15, main: 'career', more: [], quits: 'sudden' }, { career: { goal: 'grow', exp: 'years', stuck: ['unseen'], term: 'season' } }],
  ['Бросает через неделю', 18, { busy: ['work'], blocks: days(WEEK, 10, 19, 'work'), ride: { by: 'transit', min: 35, seat: true }, home: 'alone', quiet: true, peak: 'morning', minutes: 30, main: 'study', more: [], quits: 'much' }, { study: { goal: 'focus', distract: ['phone'], begin: 'start' } }],
  ['Хочет бросить пить', 18, { busy: ['work'], blocks: days(WEEK, 9, 18, 'work'), ride: { by: 'transit', min: 30, seat: false }, home: 'family', quiet: true, peak: 'evening', minutes: 30, main: 'character', more: [], quits: 'tired' }, { character: { goal: 'break', habit: 'drink', when: 'evening' } }],
  ['Всё откладывает', 18, { busy: ['work'], blocks: days(WEEK, 10, 19, 'work'), ride: { by: 'transit', min: 30, seat: true }, home: 'alone', quiet: true, peak: 'morning', minutes: 30, main: 'character', more: ['career'], quits: 'much' }, { character: { goal: 'delay', why: 'fear', area: 'own', when: 'alone' }, career: { goal: 'grow', exp: 'start' } }],
];
const plans = P.map(([name, age, life, deep, train]) => {
  const ctx: Ctx = { packs, age, train: train ?? null };
  const s: SpheresState = open({ life: { ...EMPTY_LIFE, ...life }, deep, start: START, runs: [], off: [], today: null, asked: null, topics: [], words: [], nights: [], gauges: [] }, ctx, START);
  const items = placeWeek(s, ctx);
  const later = fill(fill(s, ctx, plusDays(START, 7)), ctx, plusDays(START, 14));
  return { name, s, ctx, items, later };
});
describe('14 людей', () => {
  it('у каждого есть дела, за рулём и сверх обещанного нет', () => {
    for (const { name, s, items } of plans) {
      expect(items.length, name).toBeGreaterThan(0);
      if (s.life.ride.by === 'drive') expect(items.some((i) => i.moment === 'ride'), name).toBe(false);
      for (let d = 0; d < 7; d++) expect(items.filter((i) => i.day === d).reduce((n, i) => n + i.min, 0), name).toBeLessThanOrEqual(s.life.minutes * 0.6);
    }
  });
  it('у разных людей разные планы', () => {
    const set = plans.map((p) => p.later.runs.map((r) => r.id));
    for (let a = 0; a < set.length; a++) for (let b = a + 1; b < set.length; b++) expect(set[a].filter((x) => set[b].includes(x)).length, `${plans[a].name} и ${plans[b].name}`).toBeLessThan(3);
  });
  it.runIf(process.env.PRINT)('печать', () => {
    const out = plans.map(({ name, s, ctx, items, later }) => [`\n## ${name}`, ...[s.life.main, ...s.life.more].map((id) => `Программа: ${programOf(s, ctx, id as SphereId, START)?.title}`),
      `В неделю ${duration(items.reduce((n, i) => n + i.min, 0))}`,
      ...s.runs.map((r) => { const m = method(packs, r)!, own = items.filter((i) => i.id === r.id); return `- ${m.title} (${own.map((i) => 'пн вт ср чт пт сб вс'.split(' ')[i.day]).join(' ')}${own[0] ? `; ${whenText(own[0], s.life)}` : `; ${m.trigger}`}): ${m.levels[r.level].do} [${m.levels[r.level].min}] ${own[0] ? because(m, s, ctx, START, own[0].moment) : ''}`; }),
      `Потом: ${later.runs.slice(s.runs.length).map((r) => method(packs, r)!.title).join('; ')}`, ...events(later, ctx).map((r) => `Если: ${method(packs, r)!.trigger}`)].join('\n'));
    console.log(out.join('\n'));
  });
});
