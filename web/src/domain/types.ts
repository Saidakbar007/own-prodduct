import type { Level, Place } from '../content/kb';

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
  /** program: всё открыто. health: ждём разрешения врача. cards: ребёнок без взрослого. */
  access: 'program' | 'health' | 'cards';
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
  rest: { until: number; total: number; item: number; set: number } | null;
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
  practices: Practice[];
  /** Сферы, которые человек выбрал кроме тела. */
  focus: string[];
  /** Напоминания о тренировке, только в Android-приложении. */
  reminders: boolean;
  /** Запас на чёрный день: цель, отложено, взнос в месяц. */
  cushion: { goal: number; have: number; save: number } | null;
  /** Личные пометки к упражнениям: высота сиденья, хват. */
  notes: Record<string, string>;
  /** Вес тела по дням, только 18+. */
  body: { day: string; kg: number }[];
  /** Сколько тренировок было, когда в последний раз сохраняли копию. */
  backupAt: number;
  installHintHidden: boolean;
}
