import { describe, expect, it } from 'vitest';
import { applyStory, asPlanned, parseStory, writeSets } from '../../src/domain/told';
import type { ItemLog } from '../../src/domain/types';

const item = (card: string, kg: number, sets = 3, lo = 8, hi = 12, unit: 'reps' | 'sec' = 'reps'): ItemLog => ({
  slot: card, card, key: card, loaded: kg > 0, skipped: false, rx: { sets, lo, hi, unit, per: '', reserve: [2, 2], rest: 120 },
  sets: Array.from({ length: sets }, () => ({ kg, reps: lo, done: false, rir: null })),
});
const DAY = [item('bench-press', 75), item('back-squat', 95), item('pull-up', 0, 3, 5, 10), item('db-shoulder', 20), item('plank', 0, 3, 30, 60, 'sec'), item('db-curl', 12)];
const say = (t: string) => {
  const s = parseStory(t, DAY);
  return Object.fromEntries(s.items.map((x) => [DAY[x.n].card, x.skip ? 'нет' : (x.sets ?? []).map((q) => (q.kg ? `${q.kg}x${q.reps}` : `${q.reps}`)).join(' ') + (x.rir === undefined ? '' : ` @${x.rir}`)]));
};

describe('рассказ о тренировке своими словами', () => {
  it.each([
    ['жим лёжа 80 3 по 10', { 'bench-press': '80x10 80x10 80x10' }],
    ['жим лежа 80 кг 3х10', { 'bench-press': '80x10 80x10 80x10' }],
    ['жим лёжа 80х10х3', { 'bench-press': '80x10 80x10 80x10' }],
    ['жим лёжа 3х10х80', { 'bench-press': '80x10 80x10 80x10' }],
    ['жим лёжа 3 подхода по 10 раз 80 кг', { 'bench-press': '80x10 80x10 80x10' }],
    ['жим лёжа 80 кг 3 подхода по 10', { 'bench-press': '80x10 80x10 80x10' }],
    ['жим лёжа 80 на 10 3 подхода', { 'bench-press': '80x10 80x10 80x10' }],
    ['жим лёжа 3 по 10', { 'bench-press': '75x10 75x10 75x10' }],
    ['жим лёжа восемьдесят два с половиной', { 'bench-press': '82x8 82x8 82x8' }],
    ['жал лёжа восемьдесят пять килограмм три подхода по десять', { 'bench-press': '85x10 85x10 85x10' }],
    ['присед сто двадцать на восемь', { 'back-squat': '120x8' }],
    ['присед 60х10 80х8 100х5', { 'back-squat': '60x10 80x8 100x5' }],
    ['жим лёжа 77,5: 10, 9, 8', { 'bench-press': '77.5x10 77.5x9 77.5x8' }],
    ['подтягивания 8 7 6', { 'pull-up': '8 7 6' }],
    ['подтянулся 8,7,6', { 'pull-up': '8 7 6' }],
    ['подтягивания 3х8', { 'pull-up': '8 8 8' }],
    ['планка 40 сек 3 подхода', { plank: '40 40 40' }],
    ['планка 1 минута', { plank: '60' }],
    ['бицепс 14 кг 12 12 10', { 'db-curl': '14x12 14x12 14x10' }],
    ['жим лёжа 80 3 по 10, присед 100х8х3, планку не делал', { 'bench-press': '80x10 80x10 80x10', 'back-squat': '100x8 100x8 100x8', plank: 'нет' }],
    ['не делал планку. подтягивания 10 9 8 легко', { plank: 'нет', 'pull-up': '10 9 8 @4' }],
    ['жим лёжа 80 3 по 10 тяжело', { 'bench-press': '80x10 80x10 80x10 @0' }],
    ['жим лёжа 80 3 по 10 в запасе 1', { 'bench-press': '80x10 80x10 80x10 @1' }],
    ['жим лёжа по плану, присед пропустил', { 'bench-press': '75x8 75x8 75x8', 'back-squat': 'нет' }],
    ['жим гантелей сидя 22 3 по 10', { 'db-shoulder': '22x10 22x10 22x10' }],
    ['преседания 100 3 по 8', { 'back-squat': '100x8 100x8 100x8' }],
  ])('%s', (t, want) => { expect(say(t)).toEqual(want); });

  it('чужое упражнение и невозможные числа не угадываем', () => {
    expect(parseStory('жим ногами 200 3 по 10', DAY)).toMatchObject({ items: [], unknown: [expect.stringContaining('жим ногами')] });
    expect(parseStory('жим лёжа 900 3 по 10', DAY).items).toEqual([]);
    expect(parseStory('Было хорошо, спал 8 часов', DAY).items).toEqual([]);
    expect(parseStory('болит плечо, кололо в груди', DAY).items).toEqual([]);
  });
  it('всё по плану закрывает только то, о чём не сказали', () => {
    const s = parseStory('Всё по плану. Присед 90 3 по 6', DAY);
    const list = applyStory(DAY, s, 5);
    expect(list[0].sets.every((x) => x.done && x.kg === 75)).toBe(true);
    expect(list[1].sets.map((x) => x.reps)).toEqual([6, 6, 6]);
  });
  it('«всё по плану» в одной фразе с поправками: поправки не теряются', () => {
    const s = parseStory('всё по плану, было легко, присед 90 6 6 5 на пределе, планку не делал', DAY);
    expect(s.all).toBe(true);
    expect(s.items).toMatchObject([{ n: 1, sets: [{ reps: 6 }, { reps: 6 }, { reps: 5 }], rir: 0 }, { n: 4, skip: true }]);
    const b = parseStory('жим лёжа 80 3 по 10, остальное по плану, заболело колено', DAY);
    expect(b.all).toBe(true);
    expect(b.items).toHaveLength(1);
    const list = applyStory(DAY, b, 5);
    expect(list.slice(1).every((i) => i.sets.every((x) => x.done))).toBe(true);
    expect(parseStory('всё по плану, кроме планки', DAY)).toMatchObject({ all: true, items: [{ n: 4, skip: true }] });
    expect(parseStory('присед, все подходы по плану', DAY).all).toBe(false);
  });
  it('меньше подходов: остаток плана остаётся несделанным, больше: записываем все', () => {
    expect(writeSets(DAY[0], [{ kg: 80, reps: 9 }], 5, 1).sets).toMatchObject([{ kg: 80, done: true, rir: 1 }, { done: false }, { done: false }]);
    expect(writeSets(DAY[0], Array.from({ length: 5 }, () => ({ kg: 80, reps: 9 })), 5).sets).toHaveLength(5);
    expect(asPlanned(DAY[0], 5).sets.every((x) => x.done)).toBe(true);
  });
});
