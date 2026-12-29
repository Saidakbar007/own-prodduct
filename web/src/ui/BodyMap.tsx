import { memo } from 'react';
import { LEGS, META, type Part } from '../content/exerciseMeta';

const FRONT: [Part | 'foot', string][] = [
  ['trap', 'M58 37L50 43 38 47.500H58z'],
  ['delt', 'M36 49C26 49 21 57 21 69 28 68 33 63 36 57z'],
  ['chest', 'M59 50H39C35 56 35 64 38 70 44 76 54 76 59 72z'],
  ['arm', 'M21 72C17 80 16 88 18 97L26 98C31 89 33 79 32 68 29 71 26 72 21 72z'],
  ['fore', 'M17 100C12 111 10 122 10 134L16 135C22 124 26 112 26 101z'],
  ['abs', 'M49 78H59V88H48.500zM48.500 90H59V100H48zM48 102H59V120L49 115z'],
  ['obl', 'M38 74C37 87 40 100 41 112L46 114V79z'],
  ['hip', 'M41 115L59 123V133L39 125z'],
  ['quad', 'M38.500 127C33 145 34 167 40 185H52C57 167 59 150 58.500 136z'],
  ['calf', 'M39.500 194C35 209 37 226 42 240H50C54 226 55 209 52 194z'],
  ['foot', 'M42 243H50L51 251H36z'],
];
const F = Object.fromEntries(FRONT) as Record<string, string>;
const BACK: [Part | 'foot', string][] = [
  ['trap', 'M59 36L39 48 59 84z'],
  ['delt', F.delt],
  ['lat', 'M38 55C35 76 41 94 51 107L59 101V88z'],
  ['arm', F.arm],
  ['fore', F.fore],
  ['low', 'M51 109L59 104V123L43 119z'],
  ['glute', 'M42 121C35 131 37 145 46 147 55 147 59 142 59 126z'],
  ['ham', 'M39 149C35 163 38 177 41 187H53C57 173 59 161 58.500 148 52 151 45 151 39 149z'],
  ['calf', F.calf],
  ['foot', F.foot],
];

const CROP = {
  full: '0 0 120 256',
  upper: '6 36 108 92',
  lower: '10 104 100 150',
} as const;

interface Props { parts: Part[]; side: 'front' | 'back'; h: number; crop?: keyof typeof CROP; label?: string }

export const BodyMap = memo(function BodyMap({ parts, side, h, crop = 'full', label }: Props) {
  const [, , w, vh] = CROP[crop].split(' ').map(Number);
  const half = (side === 'back' ? BACK : FRONT).map(([k, d]) => (
    <path key={k} d={d} className={parts.includes(k as Part) ? 'on' : undefined} />
  ));
  return (
    <svg className="bodymap" width={Math.round((h * w) / vh)} height={h} viewBox={CROP[crop]}
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <ellipse cx="60" cy="18" rx="11" ry="14" />
      <g>{half}</g>
      <g transform="translate(120 0) scale(-1 1)">{half}</g>
      <ellipse cx="12" cy="142" rx="4.500" ry="6.500" />
      <ellipse cx="108" cy="142" rx="4.500" ry="6.500" />
    </svg>
  );
});

const LOWER: Part[] = ['quad', 'ham', 'calf', 'glute', 'hip'];
export function ExerciseMap({ id, h, label, both }: { id: string; h: number; label?: string; both?: boolean }) {
  const m = META[id];
  const crop = LOWER.includes(m.parts[0]) ? 'lower' : 'upper';
  const map = <BodyMap parts={m.parts} side={m.side} h={h} crop={crop} label={label} />;
  return m.parts === LEGS && both ? <span className="maps">{map}<BodyMap parts={m.parts} side="back" h={h} crop={crop} /></span> : map;
}
export function Thumb({ id }: { id: string }) {
  return <span className="thumb"><ExerciseMap id={id} h={44} /></span>;
}
