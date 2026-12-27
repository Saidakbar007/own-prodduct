import { META } from '../content/exerciseMeta';
import { BodyMap } from './BodyMap';
import { Move } from './Move';
import { MOVES } from './moves';

/** Показ упражнения: живая схема, а где её пока нет, карта мышц спереди и сзади. */
export function Show({ id, mini = false }: { id: string; mini?: boolean }) {
  if (MOVES[id]) return <Move id={id} label={mini ? '' : 'Движение'} mini={mini} />;
  const { parts, side } = META[id];
  if (mini) return <span className="show-map"><BodyMap parts={parts} side={side} h={104} /></span>;
  return <div className="maps show-maps"><BodyMap parts={parts} side="front" h={190} label="Мышцы спереди" /><BodyMap parts={parts} side="back" h={190} label="Мышцы сзади" /></div>;
}
