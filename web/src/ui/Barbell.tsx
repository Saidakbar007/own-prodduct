const IN_ROW = 4;

/** Штанга программы: одна тренировка, один блин. Блины не снимаются после пропуска. Длинная программа занимает несколько грифов. */
export function Barbell({ done, total, perWeek, h = 56, next = false }: {
  done: number; total: number; perWeek: number; h?: number; next?: boolean;
}) {
  const weeks = Math.ceil(total / perWeek);
  const bars = Math.ceil(weeks / IN_ROW);
  const height = bars > 1 ? Math.round(h * 0.8) : h;
  const current = Math.floor(Math.min(next ? done : Math.max(0, done - 1), total - 1) / perWeek);
  const plate = (i: number) => (i < done ? `on${i === done - 1 ? ' fresh' : ''}` : next && i === done ? 'next' : '');
  return (
    <div className="barbell" role="img" aria-label={`Штанга программы: сделано ${done} из ${total} тренировок`} style={{ '--h': `${height}px` } as React.CSSProperties}>
      {Array.from({ length: bars }, (_, b) => (
        <div className="bb-bar" key={b}>
          {Array.from({ length: IN_ROW }, (_, k) => {
            const w = b * IN_ROW + k;
            if (w >= weeks) return <div className="bb-week blank" key={w} />;
            return (
              <div className="bb-week" key={w}>
                <div className="bb-plates">
                  {Array.from({ length: Math.min(perWeek, total - w * perWeek) }, (_, d) => (
                    <i key={d} className={plate(w * perWeek + d)} style={{ height: (w * perWeek + d) % 2 ? height * 0.7 : height }} />
                  ))}
                </div>
                <span className={w === current ? 'cur' : ''}><i>Неделя </i>{w + 1}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
