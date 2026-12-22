/** Штанга программы: одна тренировка, один блин. Блины не снимаются после пропуска. */
export function Barbell({ done, total, perWeek, h = 56, next = false }: {
  done: number; total: number; perWeek: number; h?: number; next?: boolean;
}) {
  const weeks = Math.ceil(total / perWeek);
  const wide = weeks <= 5;
  const current = Math.floor(Math.min(next ? done : Math.max(0, done - 1), total - 1) / perWeek);
  return (
    <div className={`barbell${wide ? '' : ' dense'}`} role="img" aria-label={`Штанга программы: сделано ${done} из ${total} тренировок`}
      style={{ '--h': `${h}px` } as React.CSSProperties}>
      {Array.from({ length: weeks }, (_, w) => (
        <div className="bb-week" key={w}>
          <div className="bb-plates">
            {Array.from({ length: Math.min(perWeek, total - w * perWeek) }, (_, d) => {
              const i = w * perWeek + d;
              const cls = i < done ? `on${i === done - 1 ? ' fresh' : ''}` : next && i === done ? 'next' : '';
              return <i key={d} className={cls} style={{ height: i % 2 ? h * 0.7 : h }} />;
            })}
          </div>
          <span className={w === current ? 'cur' : ''}>{wide ? `Неделя ${w + 1}` : w + 1}</span>
        </div>
      ))}
    </div>
  );
}
