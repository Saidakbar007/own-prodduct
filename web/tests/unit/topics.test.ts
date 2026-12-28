import { describe, expect, it } from 'vitest';
import { plusDays } from '../../src/domain/spheres/engine';
import { again, changes, cycleDone, needsGauge, nextCycle, saveGauge } from '../../src/domain/spheres/gauge';
import { parseSpheres } from '../../src/domain/spheres/shape';
import { addTopics, answer, dueNow, GAPS, known, stateOf } from '../../src/domain/spheres/topics';
import type { SpheresState, Topic } from '../../src/domain/spheres/types';
import { loadPacks } from '../../src/content/spheres';
import { EMPTY_LIFE } from '../../src/domain/spheres/person';

const D = '2027-01-18';
const one = (): Topic => addTopics([], 'Законы Ньютона', D)[0];
describe('темы экзамена', () => {
  it('список: номера, повторы и пустые строки убраны', () => {
    const list = addTopics([], '1. Сила\n\n2) сила\n- Работа\n  Энергия ', D);
    expect(list.map((t) => t.t)).toEqual(['Сила', 'Работа', 'Энергия']);
    expect(addTopics(list, 'Импульс', D).at(-1)!.id).toBe(4);
  });
  it('каждый удачный ответ отодвигает повтор дальше', () => {
    let t = one(), day = D;
    for (const gap of GAPS) { t = answer(t, 'yes', day); expect(t.due).toBe(plusDays(day, gap)); expect(stateOf(t, day)).toBe('know'); day = t.due; expect(stateOf(t, day)).toBe('due'); }
    expect(answer(t, 'yes', day).due).toBe(plusDays(day, 30));
  });
  it('забытое возвращается завтра и первым', () => {
    let t = one();
    t = answer(t, 'yes', D); t = answer(t, 'yes', t.due);
    const lost = answer(t, 'no', plusDays(D, 4));
    expect(lost).toMatchObject({ box: 0, due: plusDays(D, 5) });
    const list = [...addTopics([lost], 'Новая', D)];
    expect(dueNow(list, plusDays(D, 5))[0].id).toBe(lost.id);
  });
  it('повтор в тот же день не считается за перерыв', () => {
    const t = answer(answer(one(), 'no', D), 'yes', D);
    expect(t).toMatchObject({ box: 0, due: plusDays(D, 1) });
  });
  it('экзамен близко: повторяем не позже кануна', () => {
    let t = one();
    for (let i = 0; i < 2; i++) t = answer(t, 'yes', t.due);
    expect(answer(t, 'yes', '2027-01-22', '2027-01-26').due).toBe('2027-01-25');
    // Экзамен прошёл: дата больше не мешает.
    expect(answer(t, 'yes', '2027-01-28', '2027-01-26').due).toBe('2027-02-04');
  });
  it('число тем, которые помнишь, считает срок', () => {
    const t = answer(one(), 'yes', D);
    expect(known([t], D)).toBe(1);
    expect(known([t], plusDays(D, 1))).toBe(0);
  });
});
describe('хранение тем и замеров', () => {
  const s: SpheresState = { life: EMPTY_LIFE, deep: {}, start: D, runs: [], off: [], today: null, asked: null, topics: [answer(one(), 'part', D)], words: [], nights: [], gauges: [] };
  it('записи без тем открываются, битые темы уходят', () => {
    const { topics: _, gauges: __, ...old } = s;
    expect(parseSpheres(old)).toMatchObject({ topics: [], words: [], nights: [], gauges: [] });
    expect(parseSpheres({ ...s, topics: [s.topics[0], { id: 2, t: 5 }, { ...s.topics[0] }, null] })!.topics).toEqual(s.topics);
  });
  it('замер просим один раз, пропуск запоминаем', async () => {
    const packs = await loadPacks(['study']);
    expect(needsGauge(s, packs)).toBe('study');
    const n = saveGauge(s, 'study', D, { recall: 4, focus: null });
    expect(needsGauge(n, packs)).toBeUndefined();
    expect(parseSpheres(n)!.gauges).toEqual(n.gauges);
  });
  it('через 4 недели: было и стало, потом новый круг с другими методами', async () => {
    const packs = await loadPacks(['study']);
    const run = { id: 'study-blank-page', sphere: 'study' as const, since: D, level: 0 as const, marks: [], from: 0, eased: false, avoid: [] };
    let n = saveGauge({ ...s, runs: [run] }, 'study', plusDays(D, 1), { recall: 4, focus: 20 });
    const end = plusDays(D, 29);
    expect([cycleDone(n, plusDays(D, 27)), cycleDone(n, end)]).toEqual([false, true]);
    expect(again(n, packs, end)).toEqual(['study']);
    n = saveGauge(n, 'study', end, { recall: 7, focus: null });
    expect(again(n, packs, end)).toEqual([]);
    expect(changes(n, packs).map((c) => [c.gauge.id, c.before, c.after, c.diff])).toEqual([['recall', 4, 7, 3]]);
    const next = nextCycle(n, end, ['study']);
    expect(next).toMatchObject({ start: end, runs: [], off: ['study-blank-page'] });
    // Второй замер становится началом следующего круга.
    expect(changes(saveGauge(next, 'study', plusDays(end, 28), { recall: 6 }), packs)[0]).toMatchObject({ before: 7, after: 6, diff: -1 });
  });
});
