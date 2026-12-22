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
