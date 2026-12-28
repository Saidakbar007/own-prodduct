/** Вымышленные люди для проверки движка. Одно и то же число даёт одного и того же человека. */
import { ASK } from '../../src/domain/spheres/ask';
import { READY } from '../../src/content/spheres';
import type { Ctx } from '../../src/domain/spheres/engine';
import type { Block, Busy, Deep, Life, Packs, SphereId } from '../../src/domain/spheres/types';

export const rng = (seed: number) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
export const START = '2027-01-18';
export interface Person { life: Life; deep: Deep; ctx: Ctx }
export function person(n: number, packs: Packs, ready: SphereId[] = READY): Person {
  const r = rng(n * 7919 + 17); r(); r();
  const pick = <T,>(x: readonly T[]) => x[Math.floor(r() * x.length)];
  const busy = [...new Set([pick(['school', 'uni', 'work', 'shifts', 'kids', 'seeking', 'own', 'pension'] as Busy[]), ...(r() < 0.4 ? [pick(['kids', 'work', 'uni'] as Busy[])] : [])])];
  const blocks: Block[] = [];
  const week = r() < 0.3 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4];
  if (busy.includes('school') || busy.includes('uni')) { const from = 480 + Math.floor(r() * 4) * 30; week.forEach((day) => blocks.push({ day, from, to: from + 300, kind: 'study' })); }
  if (busy.includes('work') || busy.includes('own')) { const from = blocks.length ? blocks[0].to + 60 : 540; const len = blocks.length ? 240 : 540; week.forEach((day) => blocks.push({ day, from, to: from + len, kind: 'work' })); }
  if (busy.includes('shifts') && !blocks.length && r() < 0.6) { const night = r() < 0.5; [0, 2, 4, 6].forEach((day) => blocks.push(night ? { day, from: 1200, to: 1920, kind: 'work' } : { day, from: 480, to: 1200, kind: 'work' })); }
  const main = pick(ready);
  const more = ready.filter((x) => x !== main).filter(() => r() < 0.4).slice(0, 2);
  const by = pick(['none', 'transit', 'passenger', 'drive', 'walk'] as const);
  const life: Life = {
    busy, blocks, ride: { by, min: by === 'none' ? 0 : 5 + Math.floor(r() * 18) * 5, seat: r() < 0.5 }, home: pick(['alone', 'parents', 'family', 'dorm', null]), quiet: pick([true, false, null]), money: pick(['debt', 'tight', 'left', null]),
    bed: pick([1320, 1380, 1410, 0, 60, 120]), up: pick([330, 390, 420, 480, 540]), peak: pick(['morning', 'day', 'evening', null]), minutes: pick([15, 30, 60]), main, more, quits: pick(['tired', 'sudden', 'bored', 'forget', 'much', null]),
  };
  const deep: Deep = {};
  for (const id of [main, ...more]) {
    const a: Record<string, string | string[]> = { goal: pick(ASK[id].goals).v };
    for (const q of ASK[id].questions) {
      if (q.when && !q.when.in.includes(String(a[q.when.id]))) continue;
      if (r() < 0.2) continue;
      a[q.id] = q.type === 'date' ? `2027-0${1 + Math.floor(r() * 4)}-${20 + Math.floor(r() * 8)}` : q.type === 'many' ? q.options!.filter(() => r() < 0.4).map((o) => o.v) : pick(q.options!).v;
    }
    deep[id] = a;
  }
  const train = r() < 0.4 ? { days: [0, 2, 4], time: pick([420, 1110, 1140]), min: pick([45, 60, 75]) } : null;
  return { life, deep, ctx: { packs, age: pick([14, 18, 18]), train } };
}
