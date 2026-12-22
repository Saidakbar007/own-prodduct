import type { CSSProperties } from 'react';
import type { Group } from '../content/exerciseMeta';
import type { Look } from '../domain/types';
import { useIsLight } from './theme';

const GROUPS: Group[] = ['chest', 'back', 'leg', 'arm'];

/** Скульптура человека. Группы мышц лежат отдельными масками и красятся в цвет темы. */
export function Figure({ look, level, style, alt = '' }: {
  look: Look; level: (g: Group) => number; style?: CSSProperties; alt?: string;
}) {
  const light = useIsLight(look);
  return (
    <div className="figure" style={style}>
      <img src={`./figure/${look.figure}-${light ? 'light' : 'clay'}.webp`} alt={alt} fetchPriority="high" />
      {GROUPS.map((g) => {
        const url = `url(./figure/${look.figure}-${g}.webp)`;
        return <div key={g} style={{ opacity: level(g), maskImage: url, WebkitMaskImage: url }} />;
      })}
    </div>
  );
}
