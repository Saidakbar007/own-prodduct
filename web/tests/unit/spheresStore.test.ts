import { describe, expect, it } from 'vitest';
import { loadPacks } from '../../src/content/spheres';
import { ageOf, ctxOf, nextAsk, openSpheres } from '../../src/domain/spheres/person';
import { deepAsks } from '../../src/domain/spheres/ask';
import { reserveDays } from '../../src/domain/spheres/reserve';
import { fail, open, plusDays, type Ctx } from '../../src/domain/spheres/engine';
import { EMPTY, parseState } from '../../src/domain/store';
import type { Profile, State } from '../../src/domain/types';
import { keepWord, kept, setWord } from '../../src/domain/spheres/words';
import { widgetText } from '../../src/domain/spheres/widget';
import { toDrop } from '../../src/domain/voice';
import { person, START } from './people';

const packs = await loadPacks(['study']);
const profile: Profile = { age: '18+', goal: 'fit', place: 'дом', level: 'новичок', hadBreak: false, strength: null, access: 'life' };
const make = (n: number): State => { const p = person(n, packs); return { ...EMPTY, profile, spheres: open({ life: p.life, deep: p.deep, start: START, runs: [], off: [], today: null, asked: null, topics: [], words: [], nights: [], gauges: [] }, p.ctx, START) }; };

describe('деньги', () => {
  it('дни запаса: без трат числа нет', () => {
    expect(reserveDays(null)).toBeNull();
    expect(reserveDays({ have: 500_000 })).toBeNull();
    expect(reserveDays({ have: 1_000_000, spend: 3_000_000 })).toBe(10);
  });
  it('старый запас открывается, битые траты нет', () => {
    const c = { goal: 1, have: 2, save: 3 };
    expect(parseState(JSON.stringify({ ...EMPTY, cushion: c }))!.cushion).toEqual(c);
    expect(parseState(JSON.stringify({ ...EMPTY, cushion: { ...c, spend: 'x' } }))).toBeNull();
  });
  it('до 18 лет про кредиты и проценты не спрашиваем', () => {
    const ids = deepAsks('money', { money: { goal: 'debt' } }, true, true);
    expect(ids.map((q) => q.id)).not.toContain('percent');
    expect(ids.find((q) => q.id === 'debts')!.options!.map((o) => o.v)).toEqual(['friends']);
  });
});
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
    const all = make(3).spheres!, s = { ...all, life: { ...all.life, main: 'study' as const, more: [] } }, c = ctxOf(make(3), packs);
    const bare = { ...s, deep: { study: { goal: 'exam' } } };
    expect(nextAsk(bare, c, START)).toBeNull();
    expect(nextAsk(bare, c, '2027-01-20')?.sphere).toBe('study');
    expect(nextAsk({ ...bare, asked: '2027-01-20' }, c, '2027-01-20')).toBeNull();
  });
});

describe('голос, слово и срочное', () => {
  it('записи: первая и пять последних', () => {
    const list = [1, 2, 3, 4, 5, 6, 7, 8].map((at) => ({ at }));
    expect(toDrop(list).map((x) => x.at)).toEqual([2, 3]);
    expect(toDrop(list.slice(0, 6))).toEqual([]);
    expect(toDrop([])).toEqual([]);
  });
  it('слово: одно на день, без ответа не считается срывом', () => {
    let s = make(1).spheres!;
    s = setWord(setWord(s, START, 'много'), START, 'мало');
    expect(s.words).toEqual([{ day: START, t: 'мало', r: null }]);
    expect(kept(s, START)).toEqual({ yes: 0, of: 0 });
    expect(kept(keepWord(s, START, 'yes'), START)).toEqual({ yes: 1, of: 1 });
    expect(parseState(JSON.stringify({ ...make(1), spheres: s }))!.spheres!.words).toEqual(s.words);
  });
  it('признаки болезни сна: метод «к врачу» в плане с первого дня, даже если сфера дополнительная', async () => {
    const all = await loadPacks(['study', 'calm']);
    for (let n = 0; n < 60; n++) {
      const p = person(n, all, ['study', 'calm']);
      const s = open({ ...make(1).spheres!, life: { ...p.life, main: 'study', more: ['calm'] }, deep: { ...p.deep, calm: { goal: 'fall', signs: 'yes' } }, runs: [], today: null, start: START }, { ...p.ctx, packs: all }, START);
      expect(s.runs.map((r) => r.id)).toContain('calm-doctor');
    }
  });
});

describe('виджет на главном экране', () => {
  const at = new Date(`${START}T07:00`).getTime();
  it('называет только учёбу, остальное нейтрально', async () => {
    const all = await loadPacks(['study', 'money', 'talk', 'calm', 'career', 'character']);
    for (let n = 0; n < 200; n++) {
      const p = person(n, all);
      const s: State = { ...EMPTY, profile, spheres: open({ ...make(1).spheres!, life: p.life, deep: p.deep, runs: [], today: null }, p.ctx, START) };
      const w = widgetText(s, all, START, at);
      const item = s.spheres!.today!.items.find((i) => w.route === `method/${i.id}`);
      if (item && item.sphere !== 'study') expect(w.title).toBe('Дело для себя');
      if (!s.spheres!.today!.items.length) expect(w.title).toBe('На сегодня всё');
      expect(w.route).toMatch(/^$|^[a-z]{1,10}(\/[a-z0-9-]{1,40})?$/);
    }
  });
  it('без анкеты и до 14 лет пусто', () => {
    expect(widgetText(EMPTY, {}, START, at).title).toBe('');
    expect(widgetText({ ...make(1), profile: { ...profile, age: 'u14' } }, packs, START, at).title).toBe('');
  });
});

it('шаг к помощи после неудач остаётся в плане и не называется «не твоё»', async () => {
  const all = await loadPacks(['character']);
  const c: Ctx = { packs: all, age: 18, train: null };
  const base = make(1).spheres!;
  let s = open({ ...base, life: { ...base.life, main: 'character', more: [] }, deep: { character: { goal: 'break', habit: 'bets' } }, runs: [], off: [], today: null }, c, START);
  const id = 'character-help-one';
  expect(s.runs[0].id).toBe(id);
  for (let i = 0; i < 6; i++) { const day = plusDays(START, i); let said: string | undefined; [s, said] = fail(s, c, id, day, i % 4 < 2 ? 'time' : 'hard'); expect(said ?? '').not.toContain('не твоё'); }
  expect(s.runs.some((r) => r.id === id)).toBe(true);
});
