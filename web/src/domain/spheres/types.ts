import type { Source } from '../../content/kb';
/** Шесть сфер с программами. Методы, анкета и план для них устроены одинаково, как упражнения и программы у тела. */
export const SPHERE_IDS = ['study', 'money', 'talk', 'career', 'calm', 'character'] as const;
export type SphereId = (typeof SPHERE_IDS)[number];

export type Busy = 'school' | 'uni' | 'work' | 'shifts' | 'kids' | 'seeking' | 'own' | 'pension';
/** Занятое время. Минуты от начала дня; ночная смена заканчивается после 1440. */
export interface Block { day: number; from: number; to: number; kind: 'study' | 'work' }
export type Ride = 'none' | 'transit' | 'passenger' | 'drive' | 'walk';

/** Общая анкета. Пропущенный ответ хранится как null: план тогда на него не опирается. */
export interface Life {
  busy: Busy[];
  blocks: Block[];
  ride: { by: Ride; min: number; seat: boolean };
  home: 'alone' | 'parents' | 'family' | 'dorm' | null;
  quiet: boolean | null;
  money: 'debt' | 'tight' | 'left' | null;
  /** Минуты от начала дня. Отбой после полуночи тоже от начала дня: 60 = 01:00. */
  bed: number;
  up: number;
  peak: 'morning' | 'day' | 'evening' | null;
  minutes: 15 | 30 | 60;
  main: SphereId;
  more: SphereId[];
  quits: 'tired' | 'sudden' | 'bored' | 'forget' | 'much' | null;
}
/** Ответы о сфере: одиночный ответ строкой, несколько списком, дата как «2026-12-28». */
export type Deep = Partial<Record<SphereId, Record<string, string | string[]>>>;

/** Момент дня, к которому привязан метод: «когда случится это, делаю то». event: случай без времени, например зарплата или покупка. */
export const MOMENTS = ['ride', 'walk', 'wake', 'gap', 'after', 'free', 'evening', 'bed', 'weekend', 'event'] as const;
export type Moment = (typeof MOMENTS)[number];
export const NEEDS = ['quiet', 'seat', 'desk', 'partner'] as const;
export type Need = (typeof NEEDS)[number];
export type Stage = 'start' | 'keep' | 'push';
export type Level = 0 | 1 | 2;
export interface MethodLevel { do: string; min: number; end: string }
export interface Method {
  id: string;
  sphere: SphereId;
  goals: string[];
  title: string;
  moments: Moment[];
  /** Только у event: когда именно, словами. */
  trigger?: string;
  needs: Need[];
  /** Факты о человеке, при которых метод нельзя, нужен хотя бы один и подходит лучше. Список фактов в ask.ts. */
  not_for: string[];
  only: string[];
  boost: string[];
  /** Сколько раз в неделю. */
  days: number;
  levels: [MethodLevel, MethodLevel, MethodLevel];
  stage: Stage;
  measure: string;
  conflicts: string[];
  why: string;
  sources: string[];
  evidence_level: string;
  book: string;
  book_checked: boolean;
  min_age: number;
  reviewer: 'trainer' | 'doctor' | 'psychologist' | 'finance' | null;
  status: 'draft';
  /** Прежняя карточка: открывается как «Почему это работает». */
  card?: string;
  photo: string;
  tool?: string;
}
export interface SphereProgram { id: string; goal: string; title: string; about: string; photo: string; only: string[]; boost: string[]; methods: string[]; check: string }
export interface Pack { id: SphereId; methods: Method[]; programs: SphereProgram[]; sources: Record<string, Source>; gauge: Gauge[] }
/** Замер в первый день и через 28 дней. */
export interface Gauge { id: string; t: string; type: 'number' | 'scale'; unit?: string; max: number; better: 'up' | 'down'; private?: boolean }
export type Packs = Partial<Record<SphereId, Pack>>;

/** done: сделал. hard: не вышло. time: не было времени. miss: день прошёл без отметки. off: день отменили, это не срыв. */
export type Mark = 'done' | 'hard' | 'time' | 'miss' | 'off';
export interface Run {
  id: string;
  sphere: SphereId;
  since: string;
  level: Level;
  marks: { day: string; r: Mark }[];
  /** С какой отметки считать успехи и срывы: сдвигается, когда меняется уровень. */
  from: number;
  /** Уже делали легче: следующий срыв меняет метод. */
  eased: boolean;
  /** В эти моменты не нашлось времени. */
  avoid: Moment[];
}
export interface Item { id: string; sphere: SphereId; level: Level; min: number; day: number; at: number | null; moment: Moment }
export interface Said { who: SphereId | 'body'; text: string }
export interface Today {
  day: string;
  items: Item[];
  /** Утренние ответы. Их же получает проверка перед тренировкой. */
  council: { sleep: number; energy: number; minutes: number; said: Said[]; trainMin: number | null } | null;
  /** Сколько минут осталось, когда день пошёл не так. */
  left: number | null;
  /** Минут на тренировку в таком дне. Нет поля: тренировка переносится. */
  train?: number;
  /** Что приложение поменяло само. */
  news: string[];
}
/** Ответ на тему без подсказки. */
export type Recall = 'yes' | 'part' | 'no';
/** Своя тема в тренажёре. box: сколько раз подряд вспомнил с перерывами. */
export interface Topic { id: number; t: string; box: number; due: string; seen: { day: string; r: Recall }[] }
export interface SpheresState {
  life: Life;
  deep: Deep;
  /** Начало программы: от него считаются недели. */
  start: string;
  runs: Run[];
  /** Методы, которые человеку не подошли. Сами не возвращаются. */
  off: string[];
  today: Today | null;
  /** День, когда задали последний уточняющий вопрос: не больше одного в день. */
  asked: string | null;
  topics: Topic[];
  /** «Слово»: одно обещание себе на день. r: null значит ещё не ответил. */
  words: { day: string; t: string; r: Recall | null }[];
  /** Сон и силы из утренних ответов за 28 дней. Копим, только если выбрана сфера «Сон и стресс». */
  nights: { day: string; sleep: number; energy: number }[];
  /** Замеры: первый в начале, следующий через 4 недели. v: null значит пропустил. */
  gauges: { sphere: SphereId; id: string; day: string; v: number | null }[];
}
