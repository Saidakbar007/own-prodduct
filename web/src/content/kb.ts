import { BAZA_CARDS, brainOf, teenExercise } from './baza';
import raw from './newlife-kb.json' with { type: 'json' };

export type Level = 'новичок' | 'средний' | 'продвинутый';
export type Place = 'зал' | 'дом';

export interface Source { title: string; url: string; kind: string; opened: string }

interface CardBase {
  id: string;
  topic: string;
  /** Сфера жизни. Без неё карточка относится к телу. */
  sphere?: string;
  title: string;
  level_from: Level;
  min_age?: number | null;
  evidence: string;
  evidence_level: string;
  sources: string[];
  teen: string;
  doctor: string;
  expert_review_required: boolean;
  reviewer: 'trainer' | 'doctor' | 'psychologist' | 'finance' | null;
  status: string;
}
export interface ExerciseCard extends CardBase {
  type: 'exercise';
  place: Place;
  muscles: string;
  setup: string;
  movement: string;
  mistakes: string;
  cue: string;
  easier: string;
  harder: string;
  swaps: string[];
  breathing: string;
}
export interface KnowledgeCard extends CardBase {
  type: 'knowledge';
  situation: string;
  why: string;
  action: string;
  dont: string;
  our_advice: string;
}
export type Card = ExerciseCard | KnowledgeCard;

export interface RawExercise { card: string; sets: number; reps: string; reserve?: string; rest_sec: number }
export interface RawDay { name: string; exercises: RawExercise[] }
export interface RawProgram {
  id: string;
  title: string;
  place: Place;
  level: string;
  weeks_total: number;
  min_age: number | null;
  days_per_week: string | number;
  equipment?: string;
  progression: string;
  weeks: { week?: number; weeks?: string; sets?: string; reserve?: string; do?: string }[];
  days?: RawDay[];
  A?: RawExercise[];
  B?: RawExercise[];
}
/** Автор опубликованной работы, на которую мы опираемся. В NewLife не участвует. */
export interface Expert { name: string; field: string; work: string; source: string }
export interface Sphere { sphere: string; about: string; book: string; evidence_url: string; note: string; min_age: number | null; experts?: Expert[] }

interface KB {
  sources: Record<string, Source>;
  cards: Card[];
  levels: {
    questions: { id: 'months' | 'break' | 'technique'; text: string; scores: [string, number][] }[];
    strength: Record<'men' | 'women', Record<'bench' | 'squat' | 'deadlift', number[]>>;
    select: Record<Level, Record<Place, string[]>>;
  };
  programs: RawProgram[];
  health_screening: { questions: string[] };
  /** Поля note и unconfirmed в базе служебные, людям их не показываем. */
  emergency: { numbers: Record<string, string> };
  experts_note: string;
  core_sphere: Omit<Sphere, 'min_age'>;
  other_spheres: Sphere[];
}

export const kb = raw as unknown as KB;

const byId = new Map<string, Card>([...BAZA_CARDS, ...kb.cards].map((c) => [c.id, c]));

export function card(id: string): Card | undefined {
  return byId.get(id);
}
export function exercise(id: string): ExerciseCard {
  const c = byId.get(id);
  if (c?.type !== 'exercise') throw new Error(`Нет карточки упражнения: ${id}`);
  return c;
}

/** Карточки о прямой опасности: открываются сразу целиком, звонок стоит первым. В дело дня не попадают. */
export const URGENT_CARDS = new Set(['emo-crisis', 'social-hurt', 'social-blackmail', 'social-bullying', 'couple-control']);

/** Подросткам не показываем вес тела, похудение, набор массы, добавки и алкоголь (teen_rules). */
const HIDDEN_FROM_MINORS = new Set(['weight-loss', 'supplements', 'gain-mass', 'alcohol-sleep']);
const ADULT_SPHERES = new Set(kb.other_spheres.filter((s) => (s.min_age ?? 0) >= 18).map((s) => s.sphere));

const ALL: Card[] = [...kb.cards, ...BAZA_CARDS];
/** Упражнения, которые до 18 лет не даём: со штангой, сложные или не для начинающих. */
const hard = (c: Card) => { if (c.type !== 'exercise') return false; const e = brainOf(c.id); return e ? !teenExercise(e) : c.level_from !== 'новичок'; };

export function visibleCards(minor: boolean): Card[] {
  if (!minor) return ALL;
  return ALL.filter((c) => (c.min_age ?? 0) < 18 && !HIDDEN_FROM_MINORS.has(c.id) && !ADULT_SPHERES.has(c.sphere ?? '') && !hard(c));
}
export const EXERCISE_COUNT = ALL.filter((c) => c.type === 'exercise').length;
export const CORE = kb.core_sphere.sphere;
export const sphereOf = (c: Card) => c.sphere ?? CORE;

export interface SphereView { name: string; about: string; info: Sphere | null; cards: Card[] }
/** Тело первое, остальные сферы в порядке базы знаний. Новая сфера появляется из данных, без нового кода. */
export function spheres(minor: boolean): SphereView[] {
  const cards = visibleCards(minor);
  const list = kb.other_spheres.filter((s) => !minor || (s.min_age ?? 0) < 18);
  return [
    { name: CORE, about: kb.core_sphere.about, info: null, cards: cards.filter((c) => !c.sphere) },
    ...list.map((info) => ({ name: info.sphere, about: info.about, info, cards: cards.filter((c) => c.sphere === info.sphere) })),
  ];
}
