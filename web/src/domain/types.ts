import type { Client } from '@baza/brain';
import type { Level, Place } from '../content/kb';
import type { SpheresState } from './spheres/types';

export type AgeGroup = 'u14' | '14-17' | '18+';
export type Goal = 'strength' | 'muscle' | 'fit' | 'lose';
export type Lift = 'bench' | 'squat' | 'deadlift';

export interface Strength {
  bodyKg: number;
  sex: 'men' | 'women' | null;
  /** Оценка максимума на один раз, посчитанная из подхода на 3–8 повторов. */
  max: Partial<Record<Lift, number>>;
}
export interface Profile {
  age: AgeGroup;
  goal: Goal;
  place: Place;
  level: Level;
  /** Ответ о перерыве: true, если не тренировался больше месяца. */
  hadBreak: boolean;
  strength: Strength | null;
  /** program: всё открыто. health: ждём разрешения врача. cards: ребёнок без взрослого. life: пришёл за другой сферой, про зал ещё не спрашивали. */
  access: 'program' | 'health' | 'cards' | 'life';
}
export interface Look {
  color: 'lime' | 'fire' | 'ice';
  mode: 'dark' | 'light' | 'auto';
  figure: 'male' | 'female';
}
export interface Plan {
  runId: string;
  programId: string;
  /** Дни недели, 0 = понедельник. */
  days: number[];
  time: string;
  /** Сколько тренировок было сделано до текущего отсчёта недель (сдвигается после долгого перерыва). */
  weekBase: number;
  /** Первую неделю делаем половину подходов: был долгий перерыв. */
  halfFirstWeek: boolean;
  /** Постоянные замены: упражнение программы → текущий вариант. */
  variants: Record<string, string>;
  /** Поправка счёта недель, когда поменялось число дней: сделанные недели остаются сделанными. */
  shift?: number;
  /** Отстающее упражнение, +1 подход на неделях 5–7. */
  lagging: string | null;
}
export interface SetLog { kg: number; reps: number; done: boolean; rir: number | null; /** Когда отметили подход. */ at?: number }
export interface ItemLog {
  /** Упражнение из программы; card может отличаться, если его заменили. */
  slot: string;
  card: string;
  rx: Rx;
  sets: SetLog[];
  skipped: boolean;
  /** Дальше только у тренировок из новой базы. key: место упражнения в программе. */
  key?: string;
  /** Записывать ли вес. Одно и то же упражнение бывает и с весом, и без. */
  loaded?: boolean;
  step?: number;
  /** Рабочий вес ещё не известен, его подбирают сегодня. */
  calibrate?: boolean;
  warm?: { kg: number; reps: number }[];
  /** Почему сегодня иначе: «облегчено», «проверка цели». */
  why?: string[];
  /** Вес по плану до правок человека: видно, взял он больше или меньше. */
  plan?: number;
  /** Техника ломалась. */
  sloppy?: boolean;
  /** Боль от 0 до 10. */
  pain?: number;
}
export interface Workout {
  id: string;
  runId: string;
  programId: string;
  day: number;
  week: number;
  kind: SessionKind;
  startedAt: number;
  endedAt: number;
  items: ItemLog[];
  /** Номер этой же тренировки в новой базе. */
  brain?: number;
  /** Облегчённая тренировка: вес ниже нарочно, для роста её не считаем. */
  easy?: boolean;
  /** Тренировка из подготовки к рекорду. */
  peak?: string;
  /** Какой день подготовки закрыт этой тренировкой, если занимался раньше срока. */
  peakDay?: string;
  /** Название дня: своя программа может измениться, а запись останется понятной. */
  name?: string;
}
export type SessionKind = 'full' | 'short' | 'restart';

/** Назначение на одно упражнение. */
export interface Rx {
  sets: number;
  lo: number;
  hi: number;
  unit: 'reps' | 'sec';
  per: string;
  reserve: [number, number];
  rest: number;
}
export interface Active {
  workout: Workout;
  index: number;
  rest: { until: number; total: number; item: number; set: number; /** Уже выбранный запас: переживает перезагрузку. */ rir?: number | null } | null;
  /** Больные места, о которых сказали сегодня. После тренировки начнём их беречь. */
  hurts?: { place: HurtPlace; kind: Hurt['kind'] }[];
  /** Замены в этой тренировке. После неё вернём прежнее упражнение, если замена не навсегда (keep). При отмене вернём всё. */
  swaps?: { key: string; item: unknown; keep?: boolean }[];
}
export type HurtPlace = 'lower_back' | 'knee' | 'shoulder' | 'elbow' | 'wrist' | 'hip' | 'neck' | 'other';
/** Больное место, которое сейчас бережём. Диагнозов и подробностей здесь нет. */
export interface Hurt {
  place: HurtPlace;
  /** new: появилась недавно. old: бывала раньше. stop: были тревожные признаки, ждём врача. */
  kind: 'new' | 'old' | 'stop';
  since: string;
  /** Последний ответ «как сейчас»: день и стало ли хуже. */
  asked: string;
  worse: boolean;
  /** Место добавили мы, а не анкета: пройдёт, и ограничение снимем. */
  ours: boolean;
  /** Программа, в которой делали замены. */
  run: string | null;
  /** Что убрали: место в программе, прежнее упражнение целиком и то, что поставили вместо него. */
  was: { key: string; day: number; item: unknown; to: string | null }[];
  /** Тренировка, после которой начали беречь. */
  workout?: string;
}
/** Движение в подготовке к рекорду. */
export interface PeakLift {
  ex: string;
  goal: number | null;
  /** Оценка максимума на сегодня. По ней считаются все оставшиеся веса. */
  e1: number;
  /** test: болело, сначала проба с половиной веса. back: проба прошла, возвращаемся легче. */
  mode: 'ok' | 'test' | 'back';
}
/** Подготовка к рекорду к выбранной дате. Оставшиеся дни не храним: считаем заново после каждого отчёта. */
export interface Peak {
  id: string;
  start: string;
  date: string;
  days: number[];
  lifts: PeakLift[];
  /** Прошлая тренировка вымотала: в следующей меньше подходов. */
  tired: boolean;
  /** Что изменил последний отчёт: прежнее состояние и объяснения. */
  last: { workout: string; lifts: PeakLift[]; tired: boolean; notes: { t: string; d: string }[] } | null;
}
/** Своя программа: дни и упражнения выбрал сам человек. */
export interface OwnItem { ex: string; sets: number; lo: number; hi: number; rest: number; kg: number | null }
export interface OwnProgram { name: string; days: { name: string; items: OwnItem[] }[] }
/** Новая база: анкета, программа и её рост. Формат client задаёт пакет «База». */
export interface Brain {
  client: Client;
  own: OwnProgram | null;
  /** День, когда человек назвал возраст: через год он станет на год старше. */
  aged: string;
  /** Состояние программы до последних тренировок: удалённая или исправленная запись не должна влиять на веса. */
  undo?: { id: string; state: NonNullable<Client['state']> }[];
}
/** Дело из карточки знаний, взятое в план. Дни хранятся как «2026-12-22». */
export interface Practice { card: string; since: number; days: string[]; active: boolean }
export interface State {
  v: 1;
  look: Look;
  profile: Profile | null;
  plan: Plan | null;
  workouts: Workout[];
  active: Active | null;
  /** Есть у всех, кто прошёл новую анкету. У старых программ пусто, они работают по-прежнему. */
  brain: Brain | null;
  practices: Practice[];
  /** Больные места, которые сейчас бережём. */
  hurts: Hurt[];
  /** Подготовка к рекорду. Пока она идёт, обычная программа ждёт. */
  peak: Peak | null;
  /** Сферы, которые человек выбрал кроме тела. */
  focus: string[];
  /** План шести сфер: ответы, методы и сегодняшний день. */
  spheres: SpheresState | null;
  /** Напоминания о тренировке, только в Android-приложении. */
  reminders: boolean;
  /** Запас на чёрный день: цель, отложено, взнос в месяц. */
  /** spend: обязательные траты месяца, из них считаем дни запаса. В старых записях его нет. */
  cushion: { goal: number; have: number; save: number; spend?: number } | null;
  /** Личные пометки к упражнениям: высота сиденья, хват. */
  notes: Record<string, string>;
  /** Вес тела по дням, только 18+. */
  body: { day: string; kg: number }[];
  /** Сколько тренировок было, когда в последний раз сохраняли копию. */
  backupAt: number;
  installHintHidden: boolean;
}
