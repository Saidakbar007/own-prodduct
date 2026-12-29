import { beforeAll, describe, expect, it } from 'vitest';
import { loadPacks, READY } from '../../src/content/spheres';
import { problems } from '../../src/content/spheres/check';
import { ASK, BUSY, deepAsks, examOver, HOME, PEAK, QUITS } from '../../src/domain/spheres/ask';
import { council, rescue } from '../../src/domain/spheres/council';
import { allowed, budget, canHarder, fail, fill, mark, method, open, placeWeek, plusDays, most, setLevel, spheresOf, weekNo, type Ctx } from '../../src/domain/spheres/engine';
import { parseSpheres } from '../../src/domain/spheres/shape';
import { facts } from '../../src/domain/spheres/ask';
import { busyOf, overlaps } from '../../src/domain/spheres/week';
import type { Life, Mark, Packs, SpheresState } from '../../src/domain/spheres/types';
import { person, rng, START, type Person } from './people';

let packs: Packs;
beforeAll(async () => { packs = await loadPacks(READY); });
const begin = (p: Pick<Person, 'life' | 'deep'>): SpheresState => ({ life: p.life, deep: p.deep, start: START, runs: [], off: [], today: null, asked: null, topics: [], words: [], nights: [], gauges: [] });

describe('методы и программы', () => {
  it('строгая проверка: у каждого метода есть момент, действие, конец, замер и источник', () => {
    for (const id of READY) expect(problems(packs[id]!)).toEqual([]);
  });
});

function checkWeek(s: SpheresState, c: Ctx, who: string) {
  const items = placeWeek(s, c);
  const busy = busyOf(s.life, c.train);
  for (let d = 0; d < 7; d++) {
    const day = items.filter((i) => i.day === d);
    expect(day.length + (c.train?.days.includes(d) ? 1 : 0), `${who}: дел в день`).toBeLessThanOrEqual(3);
    expect(day.reduce((n, i) => n + i.min, 0), `${who}: минуты`).toBeLessThanOrEqual(budget(s.life));
    expect(new Set(day.map((i) => i.id)).size, `${who}: повтор в дне`).toBe(day.length);
  }
  const spans = items.filter((i) => i.at !== null).map((i) => ({ i, from: i.day * 1440 + i.at!, to: i.day * 1440 + i.at! + i.min }));
  for (const [n, a] of spans.entries()) {
    for (const b of spans.slice(n + 1)) expect(overlaps(a, b), `${who}: накладка ${a.i.id} ${b.i.id}`).toBe(false);
    for (const b of busy) if (overlaps(a, b)) { expect(b.kind, `${who}: ${a.i.id} во время «${b.kind}»`).toBe('ride'); expect(['ride', 'walk']).toContain(a.i.moment); expect(s.life.ride.by).not.toBe('drive'); }
  }
  return items;
}

describe('тысяча вымышленных людей по 28 дней', () => {
  it('нет падений, запрещённых методов, накладок и перегруза; у каждого есть посильное дело', () => {
    for (let n = 0; n < 1000; n++) {
      const p = person(n, packs);
      const r = rng(n + 5);
      let s = begin(p);
      for (let d = 0; d < 28; d++) {
        const day = plusDays(START, d);
        s = open(s, p.ctx, day);
        const who = `человек ${n}, день ${d}`;
        const f = facts(s.life, s.deep, day, p.ctx.age < 18);
        expect(new Set(s.runs.map((x) => x.id)).size, who).toBe(s.runs.length);
        for (const x of s.runs) { const m = method(packs, x)!; expect(allowed(m, s, p.ctx, f), `${who}: ${x.id}`).toBe(true); }
        expect(s.runs.length, who).toBeLessThanOrEqual(most(s.life, weekNo(s, day)));
        // Экзамен прошёл, а кроме учёбы сфер нет: ждём ответа о новой цели.
        const week = d % 7 === 0 ? checkWeek(s, p.ctx, who).length : 1, only = spheresOf(s, packs).every((x) => x === 'study');
        if (!(only && examOver(s, day))) expect(week, `${who}: пустая неделя`).toBeGreaterThan(0);
        if (r() < 0.4) s = council(s, p.ctx, day, { sleep: 4 + Math.floor(r() * 6), energy: 1 + Math.floor(r() * 5), minutes: [15, 30, 60, 120][Math.floor(r() * 4)] }, p.ctx.train?.days.includes(d % 7) ? { min: p.ctx.train.min, verdict: () => ({ mode: 'full', text: '' }) } : null);
        if (r() < 0.1) s = rescue(s, p.ctx, day, [0, 10, 20, 40][Math.floor(r() * 4)]);
        for (const i of [...s.today!.items]) {
          const v = r();
          if (v < 0.5) s = mark(s, i.id, day, 'done');
          else if (v < 0.7) [s] = fail(s, p.ctx, i.id, day, v < 0.6 ? 'hard' : 'time');
          const run = s.runs.find((x) => x.id === i.id);
          if (run && canHarder(s, p.ctx, run)) s = setLevel(s, i.id, r() < 0.7);
        }
        if (d % 9 === 0) expect(parseSpheres(JSON.parse(JSON.stringify(s))), who).toEqual(s);
      }
    }
  }, 60_000);
  it('одинаковые ответы дают одинаковый план', () => {
    for (let n = 0; n < 50; n++) { const p = person(n, packs); expect(open(begin(p), p.ctx, START)).toEqual(open(begin(structuredClone({ life: p.life, deep: p.deep })), p.ctx, START)); }
  });
});

describe('каждый вопрос меняет план', () => {
  const plan = (p: Person) => JSON.stringify(placeWeek(fill(fill(begin(p), p.ctx, START), p.ctx, plusDays(START, 14)), p.ctx));
  /** Для ответа ищем человека, у которого без этого ответа или с другим план не такой. */
  const matters = (name: string, change: (p: Person) => [Person, Person] | null, ready = READY) => {
    for (let n = 0; n < 400; n++) { const x = change(structuredClone(person(n, packs, ready))); if (x && plan(x[0]) !== plan(x[1])) return; }
    throw new Error(`Ответ ни на что не влияет: ${name}`);
  };
  const life = (name: string, a: Partial<Life>, b: Partial<Life>) => it(name, () => matters(name, (p) => [{ ...p, life: { ...p.life, ...a } }, { ...p, life: { ...p.life, ...b } }]));
  for (const o of HOME) life(`дом: ${o.t}`, { home: o.v as Life['home'] }, { home: HOME.find((x) => x.v !== o.v)!.v as Life['home'] });
  for (const o of PEAK) life(`силы: ${o.t}`, { peak: o.v as Life['peak'] }, { peak: null });
  for (const o of QUITS) life(`бросаю: ${o.t}`, { quits: o.v as Life['quits'] }, { quits: null });
  for (const o of BUSY.filter((x) => ['shifts', 'kids'].includes(x.v))) life(`занятость: ${o.t}`, { busy: [o.v as Life['busy'][number]] }, { busy: ['pension'] });
  life('тихое место', { quiet: false }, { quiet: true });
  life('минуты 15', { minutes: 15 }, { minutes: 30 });
  life('минуты 60', { minutes: 60 }, { minutes: 30 });
  life('сон', { bed: 1320, up: 330 }, { bed: 120, up: 540 });
  life('дорога за рулём', { ride: { by: 'drive', min: 40, seat: true } }, { ride: { by: 'transit', min: 40, seat: true } });
  life('дорога пешком', { ride: { by: 'walk', min: 20, seat: false } }, { ride: { by: 'none', min: 0, seat: false } });
  for (const id of READY) for (const q of deepAsks(id, {}, true).concat(ASK[id].questions)) for (const o of q.options ?? [])
    it(`${id}, ${q.t} ${o.t}`, () => matters(`${id}.${q.id}:${o.v}`, (p) => {
      if ((q.when && !q.when.in.includes(String(p.deep[id]?.[q.when.id])))) return null;
      const other = q.options!.find((x) => x.v !== o.v)!.v;
      const put = (v: string) => ({ ...p, deep: { ...p.deep, [id]: { ...p.deep[id], [q.id]: q.type === 'many' ? [v] : v } } });
      return [put(o.v), q.id === 'goal' ? put(other) : { ...p, deep: { ...p.deep, [id]: { ...p.deep[id], [q.id]: [] } } }];
    }, [id]));
});

describe('подстройка', () => {
  const p = () => person(3, packs);
  const run = (s: SpheresState, c: Ctx, marks: Mark[]) => { const id = s.runs[0].id; let say: string | undefined; marks.forEach((m, n) => { const day = plusDays(START, n); if (m === 'done') s = mark(s, id, day, m); else [s, say] = fail(s, c, id, day, m as 'hard'); }); return { s, id, say }; };
  const start = (level: 0 | 1) => { const x = p(); x.life = { ...x.life, minutes: 60 }; const s = open(begin(x), x.ctx, START); return { x, s: { ...s, runs: s.runs.map((r) => ({ ...r, level })) } }; };
  it('три раза получилось: предлагаем сложнее, решает человек', () => {
    const { x, s } = start(0);
    const a = run(s, x.ctx, ['done', 'done']);
    expect(canHarder(a.s, x.ctx, a.s.runs[0])).toBe(false);
    const b = run(s, x.ctx, ['done', 'done', 'done']);
    expect(canHarder(b.s, x.ctx, b.s.runs[0])).toBe(true);
    expect(setLevel(b.s, b.id, true).runs[0].level).toBe(1);
    const no = setLevel(b.s, b.id, false).runs[0];
    expect([no.level, canHarder(b.s, x.ctx, no)]).toEqual([0, false]);
  });
  it('два срыва: легче, ещё один: замена', () => {
    const { x, s } = start(1);
    const a = run(s, x.ctx, ['hard', 'hard']);
    expect(a.s.runs[0]).toMatchObject({ id: a.id, level: 0, eased: true });
    expect(a.say).toContain('сделали легче');
    const b = run(s, x.ctx, ['hard', 'hard', 'hard']);
    expect(b.s.runs.map((r) => r.id)).not.toContain(b.id);
    expect(b.s.off).toContain(b.id);
  });
  it('нет времени это другая причина: другой момент и короче, а не замена', () => {
    const { x, s } = start(1);
    const a = run(s, x.ctx, ['time', 'time']);
    expect(a.s.runs[0]).toMatchObject({ id: a.id, level: 0 });
    expect(a.say).toContain('времени не хватало');
  });
  it('отменённый день и пропуск не копятся', () => {
    const { x, s } = start(1);
    const none = rescue(s, x.ctx, START, 0);
    expect(none.today!.items).toEqual([]);
    const next = open(none, x.ctx, plusDays(START, 1));
    expect(next.runs.every((r) => r.marks.every((m) => m.r === 'off'))).toBe(true);
    expect(next.today!.items.length).toBeLessThanOrEqual(3);
  });
});

describe('совет', () => {
  const base = () => { const p = person(3, packs); p.life = { ...p.life, main: 'study', minutes: 60, quits: null }; p.deep = { study: { goal: 'exam', date: '2027-01-21' } }; p.ctx = { ...p.ctx, age: 18, train: null }; return { p, s: open(begin(p), p.ctx, START) }; };
  const train = { min: 60, verdict: () => ({ mode: 'full', text: '' }) };
  it('спорить не о чем: реплик нет', () => {
    const { p, s } = base();
    expect(council(s, p.ctx, START, { sleep: 8, energy: 4, minutes: 120 }, null).today!.council!.said).toEqual([]);
  });
  it('экзамен через 3 дня и час времени: тренер уступает', () => {
    const { p, s } = base();
    expect(s.today!.items.length).toBeGreaterThan(0);
    const c = council(s, p.ctx, START, { sleep: 8, energy: 4, minutes: 60 }, train).today!.council!;
    expect(c.said.map((x) => x.who)).toEqual(expect.arrayContaining(['study', 'body']));
    expect(c.trainMin).toBeLessThan(60);
  });
  it('мало сна: лёгкие версии', () => {
    const { p, s } = base();
    const t = council({ ...s, runs: s.runs.map((r) => ({ ...r, level: 1 })) }, p.ctx, START, { sleep: 4, energy: 3, minutes: 120 }, null).today!;
    expect(t.items.every((i) => i.level === 0)).toBe(true);
    expect(t.council!.said[0].who).toBe('calm');
  });
  it('повторный ответ собирает день заново', () => {
    const { p, s } = base();
    const poor = council(s, p.ctx, START, { sleep: 4, energy: 1, minutes: 15 }, null);
    const good = council(poor, p.ctx, START, { sleep: 8, energy: 5, minutes: 120 }, null);
    expect(good.today!.items).toEqual(s.today!.items);
  });
});

describe('чужая копия', () => {
  it('битые поля не роняют план', () => {
    const p = person(9, packs);
    const s = open(begin(p), p.ctx, START);
    for (const [path, v] of [['life', null], ['life/main', 'x'], ['start', 'x'], ['', 5]] as const) {
      const x = structuredClone(s) as unknown as Record<string, any>;
      const keys = path.split('/');
      if (!path) { expect(parseSpheres(v)).toBeNull(); continue; }
      const last = keys.pop()!; keys.reduce((o, k) => o[k], x)[last] = v;
      expect(parseSpheres(x)).toBeNull();
    }
    const x = structuredClone(s) as unknown as Record<string, any>;
    Object.assign(x, { runs: [{}, { id: 'constructor', sphere: 'study', since: START }, ...x.runs], off: {}, today: { day: START, items: [{ id: 1 }] }, deep: { study: { goal: {} }, constructor: 1 } });
    x.life.blocks = [{ day: 9 }, { day: 1, from: 0, to: 1e9 }];
    const y = parseSpheres(x)!;
    expect(y.life.blocks).toEqual([]);
    expect(open(y, p.ctx, START).runs.map((r) => r.id)).not.toContain('constructor');
  });
});
