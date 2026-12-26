import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { card, kb } from '../../src/content/kb';
import { programs } from '../../src/domain/programs';
import { MIX, PARTS, PHRASE, phraseOf, PILES, SEND, STAIRS } from '../../src/ui/explainData';
import { TIMERS } from '../../src/screens/Tools';
import { bounds, frame, MOVES } from '../../src/ui/moves';
import { coverOf, dayPhoto, hasPhoto } from '../../src/ui/Photo';
import people from '../../src/content/people/people.json';
import photos from '../../src/content/photos/photos.json';

const action = (id: string) => { const c = card(id); if (!c || c.type === 'exercise') throw new Error(`нет карточки ${id}`); return c.action; };
const words = (t: string) => t.toLowerCase().match(/[а-яё0-9]+/g) ?? [];

describe('помощники в уроках', () => {
  it('таймер и фраза берутся из карточки', () => {
    for (const [id, min] of Object.entries(TIMERS)) expect(action(id), id).toMatch(new RegExp(`(^|\\D)${min}(\\D|$)${min === 7 ? "|Семь минут" : ""}`));
    for (const id of PHRASE) expect(phraseOf(action(id)), id).toBeTruthy();
    for (const id of SEND) expect(PHRASE.has(id)).toBe(true);
  });
  it('подписи не добавляют ничего к карточке', () => {
    for (const [id, list] of [...Object.entries(PARTS), [PILES.id, PILES.list] as const]) {
      const known = words(action(id));
      for (const t of list) for (const w of words(t)) expect(known, `${id}: ${w}`).toContain(w);
    }
    expect(action(STAIRS.id)).toContain(`${STAIRS.steps} шагов`);
    expect([...MIX.order].sort((a, b) => a - b)).toEqual(MIX.order.map((_, i) => i));
  });
});

describe('показ движения', () => {
  it('есть у каждого упражнения, число фигур не меняется по ходу', () => {
    expect(Object.keys(MOVES).sort()).toEqual(kb.cards.filter((c) => c.type === 'exercise').map((c) => c.id).sort());
    for (const [id, m] of Object.entries(MOVES)) {
      const n = frame(m, 0).length;
      for (const t of [0, 0.3, 0.7, 1]) {
        const f = frame(m, t);
        expect(f.length, id).toBe(n);
        expect(f.map((s) => s.d).join(), id).not.toMatch(/NaN|undefined/);
      }
      expect(bounds(m).split(' ').every((x) => Number.isFinite(+x)), id).toBe(true);
    }
  });
});

it('у каждого тренировочного дня своё существующее фото', () => {
  const keys = photos.map((p) => p.key);
  for (const p of programs) {
    const list = p.days.map((_, i) => dayPhoto(p.id, i));
    for (const k of list) expect(keys, p.id).toContain(k);
    expect(new Set(list).size, p.id).toBeGreaterThan(1);
  }
});

it('у каждой карточки есть обложка, каждая обложка используется', () => {
  const keys = photos.map((p) => p.key);
  const used = new Set(kb.cards.map(coverOf));
  for (const k of keys.filter((x) => /-[23]$/.test(x))) expect(used, k).toContain(k);
  for (const name of used) expect(hasPhoto(name), name).toBe(true);
});

describe('обложки карточек сфер', () => {
  const list = kb.cards.filter((c) => c.sphere);
  it('у каждой своё решение, соседние в сфере не повторяются', () => {
    const last = new Map<string, string>();
    for (const c of list) {
      const cover = coverOf(c);
      expect(photos.map((p) => p.key), `${c.id}: добавь карточку в COVERS`).toContain(cover);
      expect(cover, c.id).not.toBe(last.get(c.sphere!));
      last.set(c.sphere!, cover);
    }
  });
  it('узнаваемых лиц нет рядом с болезнью, долгами и насилием', () => {
    const faces = ['people', 'people-2', 'people-3', 'emotions-3', 'career-3', 'focus', 'body', 'press', 'pull', 'warmup', 'study', 'dumbbell'];
    const sensitive = /^(stress-(panic|burnout)|emo-(low-mood|when-help|crisis|grief|social-anxiety|anger|move|fear-steps)|money-|social-(hurt|blackmail|bullying|lonely)|couple-(control|consent|breakup))/;
    for (const c of list.filter((x) => sensitive.test(x.id))) expect(faces, c.id).not.toContain(coverOf(c));
  });
});

it('для каждого цвета и каждой группы мышц есть фото мужчины и женщины с автором и лицензией', () => {
  const need = ['lime', 'fire', 'ice', 'arm', 'chest', 'back', 'leg'].flatMap((k) => [`${k}-male`, `${k}-female`]);
  expect(people.map((p) => p.key).sort()).toEqual(need.sort());
  for (const p of people) {
    expect(existsSync(`src/content/people/${p.file}`), p.key).toBe(true);
    expect(p.photographer && p.page.includes(String(p.pexels_id)) && p.license, p.key).toBeTruthy();
  }
});
