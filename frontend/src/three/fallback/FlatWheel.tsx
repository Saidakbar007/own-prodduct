import type { WheelSphere } from "../../api/profile";
import { useI18n } from "../../i18n";
import "./FlatWheel.css";

interface Props {
  spheres: WheelSphere[];
  onOpenSphere: (id: string) => void;
}

// Без WebGL / prefers-reduced-motion / выключателя "Эффекты": плоское
// колесо сфер + список, все функции доступны (newlife-universe §Техника).
export function FlatWheel({ spheres, onOpenSphere }: Props) {
  const { t } = useI18n();
  const n = spheres.length;
  return (
    <div className="flat-wheel">
      <div className="flat-wheel__ring" role="list">
        {spheres.map((s, i) => {
          const angle = (i / n) * 360;
          return (
            <button
              key={s.id}
              role="listitem"
              className="flat-wheel__dot"
              style={{
                transform: `rotate(${angle}deg) translate(100px) rotate(${-angle}deg)`,
                background: s.color,
                opacity: s.live ? 1 : 0.4,
              }}
              onClick={() => onOpenSphere(s.id)}
              aria-label={`${s.name}, ${t("universe.level")} ${s.level ?? "—"}`}
            />
          );
        })}
      </div>
      <ul className="flat-wheel__list">
        {spheres.map((s) => (
          <li key={s.id}>
            <button className="flat-wheel__list-item" onClick={() => onOpenSphere(s.id)}>
              <span className="flat-wheel__swatch" style={{ background: s.color }} />
              <span>{s.name}</span>
              <span className="flat-wheel__level">{s.level ?? "—"}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
