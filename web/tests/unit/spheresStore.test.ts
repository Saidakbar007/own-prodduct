import { describe, expect, it } from 'vitest';
import { loadPacks } from '../../src/content/spheres';
import { ageOf, ctxOf, nextAsk, openSpheres } from '../../src/domain/spheres/person';
import { open } from '../../src/domain/spheres/engine';
import { EMPTY, parseState } from '../../src/domain/store';
import type { Profile, State } from '../../src/domain/types';
import { person, START } from './people';

const packs = await loadPacks(['study']);
const profile: Profile = { age: '18+', goal: 'fit', place: 'дом', level: 'новичок', hadBreak: false, strength: null, access: 'life' };
const make = (n: number): State => { const p = person(n, packs); return { ...EMPTY, profile, spheres: open({ life: p.life, deep: p.deep, start: START, runs: [], off: [], today: null, asked: null, topics: [], gauges: [] }, p.ctx, START) }; };

describe('хранение плана сфер', () => {
  it('записали и открыли: план тот же', () => {
    for (let n = 0; n < 50; n++) { const s = make(n); expect(parseState(JSON.stringify(s))!.spheres).toEqual(s.spheres); }
  });
  it('записи прошлых версий открываются без плана', () => {
    const { spheres: _, ...old } = make(1);
    const s = parseState(JSON.stringify({ ...old, profile: { ...profile, access: 'program' } }))!;
    expect(s.spheres).toBeNull();
    expect(s.profile!.access).toBe('program');
  });
  it('до 14 лет и без анкеты сферы закрыты', () => {
    expect(openSpheres({ ...profile, age: 'u14' }, ['study'])).toEqual([]);
    expect(openSpheres(null, ['study'])).toEqual([]);
    expect(ageOf({ profile: { ...profile, age: 'u14' }, brain: null })).toBe(0);
    expect(ageOf({ profile: { ...profile, age: '14-17' }, brain: null })).toBe(14);
  });
  it('без программы тренировок в неделе нет', () => expect(ctxOf(make(2), packs).train).toBeNull());
  it('вопрос дня: не в первый день и не чаще раза в день', () => {
    const s = make(3).spheres!, c = ctxOf(make(3), packs);
    const bare = { ...s, deep: { study: { goal: 'exam' } } };
    expect(nextAsk(bare, c, START)).toBeNull();
    expect(nextAsk(bare, c, '2027-01-20')?.sphere).toBe('study');
    expect(nextAsk({ ...bare, asked: '2027-01-20' }, c, '2027-01-20')).toBeNull();
  });
});
