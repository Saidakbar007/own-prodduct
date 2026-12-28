import { describe, expect, it } from 'vitest';
import { plusDays } from '../../src/domain/spheres/engine';
import { needsGauge, saveGauge } from '../../src/domain/spheres/gauge';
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
});
