import raw from './newlife-kb.json' with { type: 'json' };

export type Level = 'новичок' | 'средний' | 'продвинутый';
export type Place = 'зал' | 'дом';

export interface Source { title: string; url: string; kind: string; opened: string }

interface CardBase {
  id: string;
  topic: string;
  title: string;
  level_from: Level;
  min_age?: number | null;
  evidence: string;
  evidence_level: string;
  sources: string[];
  teen: string;
  doctor: string;
  expert_review_required: boolean;
  reviewer: 'trainer' | 'doctor';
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
export interface Sphere { sphere: string; book: string; evidence_url: string; note: string }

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
  other_spheres: Sphere[];
}

export const kb = raw as unknown as KB;

const byId = new Map(kb.cards.map((c) => [c.id, c]));

export function card(id: string): Card | undefined {
  return byId.get(id);
}
export function exercise(id: string): ExerciseCard {
  const c = byId.get(id);
  if (c?.type !== 'exercise') throw new Error(`Нет карточки упражнения: ${id}`);
  return c;
}

/** Подросткам не показываем вес тела, похудение, набор массы и добавки (teen_rules). */
const HIDDEN_FROM_MINORS = new Set(['weight-loss', 'supplements', 'gain-mass']);
const ADULT_SPHERES = new Set(['Отношения']);

export function visibleCards(minor: boolean): Card[] {
  if (!minor) return kb.cards;
  return kb.cards.filter((c) => (c.min_age ?? 0) < 18 && !HIDDEN_FROM_MINORS.has(c.id));
}
export function visibleSpheres(minor: boolean): Sphere[] {
  return kb.other_spheres.filter((s) => !minor || !ADULT_SPHERES.has(s.sphere));
}
