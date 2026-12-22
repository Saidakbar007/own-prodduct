import type { ReactNode } from 'react';
import { Icon } from './icons';
import { Photo } from './Photo';

/** Сетка сфер 3 на 3: на старте это выбор, в «Сферах» это ссылки. */
export function SphereGrid({ children }: { children: ReactNode }) {
  return <div className="sphere-grid">{children}</div>;
}
const Inside = ({ name, on }: { name: string; on: boolean }) => (
  <><Photo name={name} size="tile" />{on && <i className="tile-check"><Icon n="check" s={16} w={2.8} /></i>}<b>{name}</b></>
);
const delay = (i: number) => ({ '--i': i }) as React.CSSProperties;

export const SphereLink = ({ name, on, i }: { name: string; on: boolean; i: number }) => (
  <a className="sphere-tile on-photo rise" style={delay(i)} href={`#/sphere/${encodeURIComponent(name)}`} aria-label={on ? `${name}, твоя сфера` : name}><Inside name={name} on={on} /></a>
);
export const SphereToggle = ({ name, on, i, onClick }: { name: string; on: boolean; i: number; onClick: () => void }) => (
  <button type="button" className="sphere-tile on-photo rise" style={delay(i)} aria-pressed={on} onClick={onClick}><Inside name={name} on={on} /></button>
);
