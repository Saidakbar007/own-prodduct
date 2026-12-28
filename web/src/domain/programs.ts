import { PROGRAM, PROGRAMS, type Program as BazaProgram } from '@baza/brain';
import { kb, type Level, type Place, type RawExercise, type RawProgram } from '../content/kb';
import { ONE_SIDE } from '../content/exerciseMeta';
import type { OwnProgram, Rx } from './types';

export interface ProgramExercise { card: string; rx: Rx }
export interface Program {
  id: string;
  title: string;
  place: Place;
  level: string;
  minLevel: Level;
  weeks: number;
  /** Сколько тренировок в неделю можно выбрать. */
  perWeek: number[];
  equipment: string | null;
  progression: string;
  weekNotes: string[];
  days: { name: string; exercises: ProgramExercise[] }[];
  beginner: boolean;
}

export function range(s: string): [number, number] {
  const n = (s.match(/\d+/g) ?? []).map(Number);
  if (!n.length) throw new Error(`Не разобрать диапазон: ${s}`);
  return [n[0], n[1] ?? n[0]];
}

function parse(e: RawExercise): ProgramExercise {
  const [lo, hi] = range(e.reps);
  return {
    card: e.card,
    rx: {
      sets: e.sets,
      lo,
      hi,
      unit: /\d\s*с$/.test(e.reps) ? 'sec' : 'reps',
      per: e.reps.match(/на [а-я]+$/)?.[0] ?? ONE_SIDE[e.card] ?? '',
      reserve: e.reserve ? range(e.reserve) : [2, 3],
      rest: e.rest_sec,
    },
  };
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

function weekNotes(p: RawProgram): string[] {
  const out: string[] = [];
  for (const w of p.weeks) {
    const [a, b] = range(String(w.week ?? w.weeks));
    const text = w.do?.replace('больше, чем в таблице', 'больше обычного').replace('Запас из таблицы. ', '') ?? `${cap(w.sets!.replace('как в таблице', 'все подходы программы'))}. Запас ${w.reserve} повтора.`;
    for (let i = a; i <= b; i++) out[i - 1] = text;
  }
  return out;
}

export const programs: Program[] = kb.programs.map((p) => {
  const days = p.days ?? [
    { name: 'Тренировка А', exercises: p.A! },
    { name: 'Тренировка Б', exercises: p.B! },
  ];
  const [a, b] = range(String(p.days_per_week));
  return {
    id: p.id,
    title: p.title,
    place: p.place,
    level: p.level,
    minLevel: p.level.split(' ')[0] as Level,
    weeks: p.weeks_total,
    perWeek: a === b ? [a] : [a, b],
    equipment: p.equipment ?? null,
    progression: p.progression,
    weekNotes: weekNotes(p),
    days: days.map((d) => ({ name: d.name, exercises: d.exercises.map(parse) })),
    beginner: p.level === 'новичок',
  };
});

const native = new Map<string, Rx[]>();
for (const p of programs) for (const d of p.days) for (const e of d.exercises) native.set(e.card, [...(native.get(e.card) ?? []), e.rx]);

/** Счёт заменённого упражнения: планку держат секундами, выпады считают на каждую ногу, жим ногами нет. */
export function rxFor(card: string, rx: Rx, minor: boolean): Rx {
  const own = native.get(card) ?? [];
  const per = ONE_SIDE[card] ?? own[0]?.per ?? '';
  if (!own.length || own[0].unit === rx.unit) return { ...rx, per };
  const teen = minor && own[0].unit === 'reps';
  return { ...rx, unit: own[0].unit, per, lo: teen ? 10 : own[0].lo, hi: teen ? 15 : own[0].hi };
}

/** Программа пакета в нашем виде: название, недели и дни. Упражнения под человека подбирает сам пакет. */
const fromBaza = (p: BazaProgram): Program => ({
  id: p.id,
  title: p.name,
  place: p.places.length && !p.places.includes('gym') ? 'дом' : 'зал',
  level: '',
  minLevel: 'новичок',
  weeks: p.weeks,
  perWeek: p.per_week,
  equipment: null,
  progression: p.how,
  weekNotes: [],
  days: p.sessions.map((s) => ({ name: s.name, exercises: [] })),
  beginner: (p.exp.novice ?? 0) >= 2,
});
const baza = new Map(PROGRAMS.map((p) => [p.id, fromBaza(p)]));

export const OWN = 'own';
/** Единственная программа до 14 лет. */
export const CHILD_PROGRAM = 'home-4w';
/** Программа из новой базы или своя. Старые семь работают по прежним правилам у тех, кто их начал. */
export const isBaza = (id: string) => id === OWN || baza.has(id);

/** Своя программа живёт рядом с готовыми, чтобы рост весов и отчёты работали так же. В подбор она не попадает. */
export function registerOwn(spec: OwnProgram | null): void {
  if (!spec) { delete PROGRAM[OWN]; baza.delete(OWN); return; }
  const n = spec.days.length;
  const own: BazaProgram = {
    id: OWN, name: spec.name, kind: 'modern', tagline: 'Твоя программа', who: '', how: 'Сначала растут повторы, потом вес.', cites: [], per_week: [n], mode: 'double', weeks: 12,
    sessions: spec.days.map((d) => ({ name: d.name, slots: [] })), goals: { mass: 1, strength: 1, recomp: 1, cut: 1, health: 1 }, exp: { novice: 1, inter: 1, adv: 1 },
    style: 'any', rir: 2, min_age: 18, max_age: 90, needs: [], min_recovery: 0, gentle: true, deload_every: 0, rest: [120, 90], sex: 'any', places: [], focus: [], helps: [],
    only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, origin: 'Твоя программа', reviewedBy: null,
  };
  PROGRAM[OWN] = own;
  baza.set(OWN, fromBaza(own));
}

export function program(id: string): Program {
  const p = baza.get(id) ?? programs.find((x) => x.id === id);
  if (!p) throw new Error(`Нет программы: ${id}`);
  return p;
}
