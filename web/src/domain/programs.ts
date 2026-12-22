import { kb, type Level, type Place, type RawExercise, type RawProgram } from '../content/kb';
import { ONE_SIDE } from '../content/exerciseMeta';
import type { Rx } from './types';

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

export function program(id: string): Program {
  const p = programs.find((x) => x.id === id);
  if (!p) throw new Error(`Нет программы: ${id}`);
  return p;
}
