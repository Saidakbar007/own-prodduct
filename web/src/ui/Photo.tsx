import { PROGRAM } from '@baza/brain';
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
  'home-int-4': ['pull', 'lunge', 'pushup', 'rest'], 'home-adv-4': ['warmup', 'lunge', 'pull', 'rest'],
};
/** У программ базы фото подбираем по главному движению дня. Повтор внутри программы заменяем соседним по смыслу. */
const BY_SLOT: Record<string, string[]> = {
  squat: ['body', 'lunge', 'bar'], lunge: ['lunge', 'body'], leg_ext: ['lunge', 'body'], hinge: ['deadlift', 'bar', 'body'], ham: ['deadlift', 'lunge'], glute: ['lunge', 'deadlift', 'body'],
  hpress: ['press', 'dumbbell', 'body'], ipress: ['press', 'dumbbell'], vpress: ['dumbbell', 'press', 'bar'], hpull: ['pull', 'dumbbell', 'deadlift'], vpull: ['pull', 'body', 'dumbbell'],
  lat_raise: ['dumbbell', 'press'], biceps: ['dumbbell', 'pull'], triceps: ['dumbbell', 'press'], cond: ['shoes', 'warmup'], mob: ['warmup', 'rest'], balance: ['warmup', 'shoes'],
};
const HOME: Record<string, string> = { press: 'pushup', bar: 'warmup', deadlift: 'rest' };
export function dayPhoto(programId: string, day: number): string {
  if (DAYS[programId]) return DAYS[programId][day] ?? 'body';
  const p = PROGRAM[programId];
  if (!p) return 'body';
  const home = p.places.length > 0 && !p.places.includes('gym');
  const used: string[] = [];
  for (const s of p.sessions.slice(0, day + 1)) {
    const list = (BY_SLOT[s.slots[0]?.slot] ?? ['dumbbell', 'body', 'pull', 'press', 'lunge', 'deadlift']).map((x) => (home ? HOME[x] ?? x : x));
    used.push(list.find((x) => !used.includes(x)) ?? list[0]);
  }
  return used[day] ?? 'body';
}

/**
 * Обложки карточек: фото своей сферы, а где подходит по смыслу, соседней. У соседних карточек фото разные.
 * Людей с узнаваемым лицом не ставим к болезни, долгам и насилию (условия Pexels). И то и другое проверяет тест.
 */
const COVERS: Record<string, string[]> = {
  stress: ['stress-breath', 'stress-worry-time', 'stress-muscles', 'emo-social-anxiety', 'social-lonely', 'social-bullying', 'couple-breakup', 'focus-mindful', 'char-forgive-other'],
  'stress-3': ['stress-break', 'stress-switch-off', 'stress-burnout', 'emo-grief'],
  'stress-2': ['stress-nature', 'stress-panic', 'emo-anger', 'focus-no-internet'],
  'focus-3': ['stress-too-much', 'study-ai', 'money-trading', 'focus-day-plan'],
  'study-2': ['stress-exam', 'study-space', 'study-explain', 'study-example'],
  shoes: ['stress-move', 'emo-move', 'focus-walk'],
  'focus-2': ['stress-news', 'study-phone', 'money-scam', 'social-blackmail', 'couple-phone', 'focus-notify', 'focus-batch', 'char-compare'],
  sleep: ['stress-sleep', 'study-sleep'],
  emotions: ['emo-low-mood', 'emo-thought-is-thought', 'emo-crisis', 'social-hurt'],
  'emotions-2': ['emo-check-thought', 'emo-write', 'emo-when-help', 'study-handwrite', 'focus-return'],
  'emotions-3': ['emo-kind'],
  'character-2': ['emo-fear-steps', 'char-start', 'char-story'],
  study: ['study-test', 'study-highlight', 'focus-music'],
  'study-3': ['study-mix', 'study-plan-time', 'study-styles'],
  career: ['career-feedback', 'career-offer', 'career-initiative'],
  'career-2': ['career-practice', 'career-search', 'career-impostor'],
  'career-3': ['career-ties', 'career-first-experience', 'career-ai'],
  'career-interview': ['career-interview'],
  'talk-hall': ['social-speech'],
  'people-2': ['social-reach', 'social-listen', 'social-no', 'char-humble'],
  'character-3': ['career-goal', 'char-change', 'char-gratitude'],
  'people-3': ['career-mentor', 'social-liking', 'social-hours', 'social-ask-help', 'char-kind'],
  'money-3': ['money-track', 'money-debt', 'money-subs', 'money-installments'],
  'money-2': ['money-cushion', 'money-inflation', 'money-spread', 'couple-money'],
  money: ['money-auto', 'money-gambling', 'money-pyramid', 'money-give'],
  people: ['social-questions', 'social-deep', 'social-compliment'],
  'love-2': ['couple-good-news', 'couple-new'],
  love: ['couple-soft-start', 'couple-apology', 'couple-control', 'couple-consent'],
  'love-3': ['couple-third-view', 'couple-appreciate', 'couple-chores'],
  focus: ['focus-friction', 'focus-limit', 'focus-short-video'],
  food: ['char-remove-temptation'],
  character: ['char-forgive', 'char-values', 'char-awe'],
  warmup: ['char-discomfort'],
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
