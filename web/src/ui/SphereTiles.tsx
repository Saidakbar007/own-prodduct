import type { ReactNode } from 'react';
import { plural } from '../domain/dates';
import { Icon } from './icons';
import { Photo } from './Photo';

/** Сетка сфер 3 на 3: на старте это выбор, в «Сферах» это ссылки. */
export function SphereGrid({ children }: { children: ReactNode }) {
  return <div className="sphere-grid">{children}</div>;
}
const Inside = ({ name, photo, on }: { name: string; photo?: string; on: boolean }) => (
  <><Photo name={photo ?? name} size="tile" />{on && <i className="tile-check"><Icon n="check" s={16} w={2.8} /></i>}<b>{name}</b></>
);
const delay = (i: number) => ({ '--i': i }) as React.CSSProperties;

export const SphereLink = ({ name, on, i, photo, to }: { name: string; on: boolean; i: number; photo?: string; to?: string }) => (
  <a className="sphere-tile on-photo rise" style={delay(i)} href={`#/${to ?? `sphere/${encodeURIComponent(name)}`}`} aria-label={on ? `${name}, твоя сфера` : name}><Inside name={name} photo={photo} on={on} /></a>
);
export const TopicLink = ({ sphere, topic, n, i }: { sphere: string; topic: string; n: number; i: number }) => (
  <a className="sphere-tile topic-tile on-photo rise" style={delay(i)} href={`#/know/${encodeURIComponent(sphere)}/${encodeURIComponent(topic)}`}><Photo name={topic} size="tile" /><b>{topic}</b><small>{n} {plural(n, 'карточка', 'карточки', 'карточек')}</small></a>
);
export const SphereToggle = ({ name, on, i, onClick }: { name: string; on: boolean; i: number; onClick: () => void }) => (
  <button type="button" className="sphere-tile on-photo rise" style={delay(i)} aria-pressed={on} onClick={onClick}><Inside name={name} on={on} /></button>
);
