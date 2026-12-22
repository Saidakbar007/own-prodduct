export function Spark({ v }: { v: number[] }) {
  const min = Math.min(...v);
  const max = Math.max(...v);
  const pts = v.map((x, i) => [5 + (i * 50) / (v.length - 1), 32 - ((x - min) / (max - min || 1)) * 24] as const);
  const [x, y] = pts.at(-1)!;
  return (
    <svg className="spark" aria-hidden="true" width="60" height="40" viewBox="0 0 60 40">
      <path d={`M${pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}`} /><circle cx={x} cy={y} r="4" />
    </svg>
  );
}
