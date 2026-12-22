import photos from '../content/photos/photos.json';

const files = import.meta.glob<string>('../content/photos/*.webp', { eager: true, query: '?url', import: 'default' });
const url = (f: string) => files[`../content/photos/${f}`];
/** Темы тела со своими фото. */
const TOPICS: Record<string, string> = { Питание: 'food', 'Сон и восстановление': 'sleep', Привычки: 'habits' };

const find = (name: string) => photos.find((p) => p.sphere === name || p.key === TOPICS[name]);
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
