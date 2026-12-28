import { describe, expect, it } from 'vitest';
import { loadPacks, READY } from '../../src/content/spheres';
import { facts } from '../../src/domain/spheres/ask';
import { council, rescue, undoRescue } from '../../src/domain/spheres/council';
import { dayNow, fail, helpOf, mark, markOf, open, plusDays, replan, type Ctx } from '../../src/domain/spheres/engine';
import { again, changes, later, saveGauge } from '../../src/domain/spheres/gauge';
import { EMPTY_LIFE } from '../../src/domain/spheres/person';
import { parseSpheres } from '../../src/domain/spheres/shape';
import type { Deep, Life, SpheresState } from '../../src/domain/spheres/types';
import { setWord } from '../../src/domain/spheres/words';
import { person, START } from './people';

/** Ошибки, найденные проверкой живого сайта 28 декабря 2026 года. Номера как в отчёте. */
const packs = await loadPacks(READY);
const c: Ctx = { packs, age: 18, train: null };
const make = (life: Partial<Life>, deep: Deep, start = START): SpheresState => ({ life: { ...EMPTY_LIFE, ...life }, deep, start, runs: [], off: [], today: null, asked: null, topics: [], words: [], nights: [], gauges: [] });
const train = { min: 46, verdict: () => ({ mode: 'full', text: '' }) };

describe('ошибки живой версии', () => {
  it('1: опасная фраза не становится обещанием, старая запись убирается', () => {
    const s = make({ main: 'character' }, {});
    expect(setWord(s, START, 'покончить с собой').words).toEqual([]);
    expect(setWord(s, START, 'пройдусь').words).toHaveLength(1);
    expect(parseSpheres({ ...s, words: [{ day: START, t: 'покончить с собой', r: null }, { day: START, t: 'пройдусь', r: null }] })!.words.map((w) => w.t)).toEqual(['пройдусь']);
  });
  it('2, 13: скрытый ответ и ответ не по возрасту на план не влияют', () => {
    const life = { ...EMPTY_LIFE, main: 'character' as const, more: ['money' as const] };
    const deep = { character: { goal: 'delay', habit: 'drink' }, money: { goal: 'debt', debts: ['late'] } };
    expect(facts(life, deep, START, false).has('character.habit:drink')).toBe(false);
    expect(facts(life, deep, START, false).has('money.debts:late')).toBe(true);
    expect(facts(life, deep, START, true).has('money.debts:late')).toBe(false);
    expect(facts(life, { ...deep, character: { goal: 'break', habit: 'drink' } }, START, false).has('character.habit:drink')).toBe(true);
  });
  it('3: ответ среди дня ведёт к помощи и сразу меняет сегодняшний план', () => {
    for (const [id, was, now, need] of [['character', { goal: 'break' }, { goal: 'break', habit: 'drink' }, 'habit'], ['money', { goal: 'debt' }, { goal: 'debt', debts: ['late'] }, 'debt']] as const) {
      for (let d = 1; d < 8; d++) {
        const day = plusDays(START, d);
        const s = open(open(make({ main: id }, { [id]: was as never }), c, START), c, day);
        expect(helpOf(s, day, false)).toBeNull();
        const q = { ...s, deep: { [id]: now as never } };
        expect(helpOf(q, day, false)).toBe(need);
        const y = replan(q, c, day), first = y.runs[0].id;
        expect(s.runs.map((r) => r.id)).not.toContain(first);
        expect(y.today!.items.map((i) => i.id)).toContain(first);
        // Даже уставшему «Совет» это дело оставляет.
        expect(council(y, c, day, { sleep: 4, energy: 1, minutes: 15 }, train).today!.items.map((i) => i.id)).toContain(first);
      }
    }
  });
  it('4: в первый день есть хотя бы одно дело', () => {
    for (let n = 0; n < 300; n++) for (let d = 0; d < 7; d++) {
      const p = person(n, packs), day = plusDays(START, d);
      if (p.ctx.train?.days.includes(d)) continue;
      const s = open({ ...make({}, p.deep, day), life: p.life }, p.ctx, day);
      expect(s.today!.items.length, `человек ${n}, день ${d}`).toBeGreaterThan(0);
    }
  }, 60_000);
  it('5: «День пошёл не так» отменяется, другое время считается из полного дня', () => {
    for (let n = 0; n < 200; n++) {
      const p = person(n, packs), s = open({ ...make({}, p.deep), life: p.life }, p.ctx, START);
      const none = rescue(s, p.ctx, START, 0);
      expect(none.today!.items).toEqual([]);
      expect(undoRescue(none, p.ctx, START, null)).toEqual(s);
      expect(rescue(none, p.ctx, START, 40).today).toEqual(rescue(s, p.ctx, START, 40).today);
    }
  }, 60_000);
  it('7: на 30 и 40 минут тренировка остаётся', () => {
    const s = open(make({ main: 'study', minutes: 30 }, { study: { goal: 'subject' } }), c, START);
    const day = council(s, c, START, { sleep: 8, energy: 4, minutes: 30 }, train);
    expect(day.today!.council!.trainMin).toBe(30);
    expect(council(s, c, START, { sleep: 8, energy: 4, minutes: 15 }, train).today!.council!.trainMin).toBeNull();
    const bad = rescue(s, c, START, 40, train);
    expect(bad.today!.train).toBe(30);
    expect(30 + bad.today!.items.reduce((n, i) => n + i.min, 0)).toBeLessThanOrEqual(40);
    expect(parseSpheres(JSON.parse(JSON.stringify(bad)))).toEqual(bad);
    expect(rescue(s, c, START, 20, train).today!.train).toBeUndefined();
  });
  it('9: дело после полуночи ещё вчерашнее, пока его можно успеть', () => {
    const s = open(make({ main: 'study' }, { study: { goal: 'subject' } }), c, START), id = s.runs[0].id;
    const late = { ...s, today: { ...s.today!, items: [{ id, sphere: 'study' as const, level: 0 as const, min: 5, day: 0, at: 1455, moment: 'bed' as const }] } };
    const next = plusDays(START, 1), at = (t: string) => new Date(`${next}T${t}`).getTime();
    expect(dayNow(late, at('00:20'))).toBe(START);
    expect(dayNow(late, at('01:10'))).toBe(next);
    expect(dayNow(mark(late, id, START, 'done'), at('00:20'))).toBe(next);
    expect(dayNow(null, at('00:20'))).toBe(next);
  });
  it('10: замер в середине программы не пропадает', () => {
    const put = (s: SpheresState, d: number, v: number) => saveGauge(s, 'study', plusDays(START, d), { recall: v });
    const s = make({ main: 'study' }, {});
    for (const [first, second] of [[14, 28], [20, 34], [0, 28]]) {
      const a = put(s, first, 4);
      expect(again(a, packs, plusDays(START, second - 1))).toEqual([]);
      expect(again(a, packs, plusDays(START, second))).toEqual(['study']);
      expect(changes(put(a, second, 7), packs)).toMatchObject([{ before: 4, after: 7 }]);
    }
    expect(later(put(s, 20, 4), packs, 'study', plusDays(START, 28))).toBe(plusDays(START, 34));
  });
  it('12: два нажатия за день считаются одним', () => {
    let s = open(make({ main: 'study', minutes: 60 }, { study: { goal: 'subject' } }), c, START);
    const id = s.runs[0].id;
    s = { ...s, runs: s.runs.map((r) => ({ ...r, level: 1 as const })) };
    [s] = fail(s, c, id, START, 'hard');
    [s] = fail(s, c, id, plusDays(START, 1), 'hard');
    expect(s.runs.find((r) => r.id === id)!.level).toBe(0);
    const [y, say] = fail(s, c, id, plusDays(START, 1), 'hard');
    expect(y.runs.map((r) => r.id)).toContain(id);
    expect(say).toContain('уже отметили');
    expect(markOf(y, id, plusDays(START, 1))).toBe('hard');
  });
});
