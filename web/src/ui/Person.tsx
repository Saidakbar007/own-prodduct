import type { CSSProperties } from 'react';
import type { Group } from '../content/exerciseMeta';
import people from '../content/people/people.json';
import type { Look } from '../domain/types';
import { darkVars } from './theme';

const files = import.meta.glob<string>('../content/people/*.webp', { eager: true, query: '?url', import: 'default' });

/** Без группы мышц: портрет под цвет темы. С группой: человек, у которого она в работе. */
export const personKey = (look: Look, group?: Group | null) => `${group ?? look.color}-${look.figure}`;
const find = (look: Look, group?: Group | null) => people.find((p) => p.key === personKey(look, group))!;

/** Снимки тёмные, поэтому всё поверх них берёт тёмные цвета той же темы. */
export const onPerson = (look: Look) => darkVars(look.color) as CSSProperties;

export function Person({ look, group, alt = '' }: { look: Look; group?: Group | null; alt?: string }) {
  const p = find(look, group);
  return <img key={p.key} className="person" src={files[`../content/people/${p.file}`]} alt={alt} fetchPriority="high" />;
}
export function PersonCredit({ look, group }: { look: Look; group?: Group | null }) {
  const p = find(look, group);
  return <p className="note">Фото: <a className="source" href={p.page} target="_blank" rel="noreferrer">{p.photographer}, Pexels</a></p>;
}
