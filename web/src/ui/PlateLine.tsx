import { num } from '../domain/dates';
import { BAR_KG, platesPerSide } from '../domain/plates';

/** Какие блины повесить на каждую сторону. */
export function PlateLine({ kg }: { kg: number }) {
  if (kg < BAR_KG) return <small className="mu">Легче грифа 20 кг: возьми короткий гриф или гантели.</small>;
  const { plates, rest } = platesPerSide(kg);
  return (
    <div className="plates">
      <small className="mu">{plates.length ? 'На каждую сторону' : 'Пустой гриф 20 кг'}</small>
      {plates.length > 0 && <div>{plates.map((p, i) => <b key={i} style={{ '--p': p } as React.CSSProperties}>{String(p).replace('.', ',')}</b>)}</div>}
      {rest > 0 && <small className="mu">Точно не собрать, не хватит {num(rest * 2)} кг.</small>}
    </div>
  );
}
