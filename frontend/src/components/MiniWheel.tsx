import type { WheelSphere } from "../api/profile";
import { useI18n } from "../i18n";

interface Props {
  spheres: WheelSphere[];
  size?: number;
}

// Мини-колесо жизни — та же геометрия, что miniWheel() в figma.html
// (11 сфер по кругу, радиус точки от уровня). API отдаёт только текущий
// уровень, не точку А — рисуем один контур, а не "было/стало" как в
// мокапе (это не выдумка данных, это честно то, что есть).
export function MiniWheel({ spheres, size = 220 }: Props) {
  const { t } = useI18n();
  const c = size / 2;
  const n = spheres.length || 1;

  const point = (i: number, level: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const r = size * 0.1 + size * 0.38 * (level / 10);
    return [c + r * Math.cos(a), c + r * Math.sin(a)] as const;
  };

  const polygon = spheres.map((s, i) => point(i, s.level ?? 0).join(",")).join(" ");

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label={t("universe.open_wheel")}>
      <g fill="none" stroke="var(--line)">
        {[0.2, 0.35, 0.5].map((f) => (
          <circle key={f} cx={c} cy={c} r={size * f * 0.96} />
        ))}
      </g>
      <polygon points={polygon} fill="var(--accent)" fillOpacity={0.16} stroke="var(--accent)" strokeWidth={1.6} />
      {spheres.map((s, i) => {
        const [x, y] = point(i, s.level ?? 0);
        return <circle key={s.id} cx={x} cy={y} r={3.6} fill={s.color} />;
      })}
    </svg>
  );
}
