import { sphereOf, type Card } from '../content/kb';
import photos from '../content/photos/photos.json';

const files = import.meta.glob<string>('../content/photos/*.webp', { eager: true, query: '?url', import: 'default' });
const url = (f: string) => files[`../content/photos/${f}`];
/** Темы тела со своими фото. */
const TOPICS: Record<string, string> = {
  Питание: 'food', 'Сон и восстановление': 'sleep', Привычки: 'habits', 'Упражнения для зала': 'bar', 'Упражнения для дома': 'pushup',
  'Как тренироваться': 'warmup', 'Тяжёлые тренировки': 'deadlift', 'Первые дни и безопасность': 'shoes', Возвращение: 'rest',
};
/** Фото тренировочных дней: по порядку дней программы. */
const DAYS: Record<string, string[]> = {
  'gym-4w': ['bar', 'dumbbell'], 'home-4w': ['pushup', 'lunge'], 'gym-int-4': ['press', 'body', 'pull', 'deadlift'],
  'gym-heavy-3': ['body', 'press', 'deadlift'], 'gym-adv-5': ['pull', 'deadlift', 'press', 'dumbbell', 'body'],
  'home-int-4': ['pushup', 'lunge', 'pushup', 'rest'], 'home-adv-4': ['pushup', 'lunge', 'pushup', 'rest'],
};
export const dayPhoto = (programId: string, day: number) => DAYS[programId]?.[day] ?? 'body';

/** Свои обложки карточек, чтобы фото в сфере не повторялось. У остальных фото сферы. Людей с узнаваемым лицом не ставим к болезни, долгам и насилию. */
const COVERS: Record<string, string[]> = {
  'stress-2': ['stress-break', 'stress-nature', 'stress-panic'], 'stress-3': ['stress-worry-time', 'stress-switch-off'],
  'emotions-2': ['emo-check-thought', 'emo-write', 'emo-when-help'], 'emotions-3': ['emo-kind'],
  'study-2': ['study-space', 'study-explain'], 'study-3': ['study-phone', 'study-plan-time'],
  'career-2': ['career-practice', 'career-search'], 'career-3': ['career-ties', 'career-first-experience'],
  'money-2': ['money-cushion', 'money-auto'], 'money-3': ['money-track', 'money-debt', 'money-gambling'],
  'people-2': ['social-questions', 'social-reach'], 'people-3': ['social-liking', 'social-hours'],
  'love-2': ['couple-good-news', 'couple-new'], 'love-3': ['couple-third-view', 'couple-appreciate'],
  'focus-2': ['focus-friction', 'focus-batch'], 'focus-3': ['focus-day-plan', 'focus-no-internet'],
  'character-2': ['char-start', 'char-change', 'char-story'], 'character-3': ['char-values', 'char-gratitude'],
};
const COVER = new Map(Object.entries(COVERS).flatMap(([key, ids]) => ids.map((id) => [id, key] as const)));
/** Имя фото для карточки: своя обложка, тема тела или сфера. */
export const coverOf = (c: Card) => COVER.get(c.id) ?? (hasPhoto(c.sphere ?? c.topic) ? c.sphere ?? c.topic : sphereOf(c));

const find = (name: string) => photos.find((p) => p.sphere === name || p.key === (TOPICS[name] ?? name));
export const hasPhoto = (name: string) => !!find(name);

/** Фото лежит под текстом, поэтому для чтения с экрана оно скрыто. */
export function Photo({ name, size }: { name: string; size: 'tile' | 'hero' }) {
  const p = find(name);
  return p ? <img className="photo" src={url(p[size])} alt="" loading={size === 'tile' ? 'lazy' : undefined} decoding="async" /> : null;
}
export function PhotoHead({ name, about }: { name: string; about?: string }) {
  return <header className="photo-head on-photo"><Photo name={name} size="hero" /><h1>{name}</h1>{about && <p>{about}</p>}</header>;
}
export function PhotoCredit({ name }: { name: string }) {
  const p = find(name);
  return p ? <p className="note">Фото: <a className="source" href={p.page} target="_blank" rel="noreferrer">{p.photographer}, Pexels</a></p> : null;
}
