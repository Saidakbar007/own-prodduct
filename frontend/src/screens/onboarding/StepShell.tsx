import type { ReactNode } from "react";
import { useI18n } from "../../i18n";
import "./OnboardingWizard.css";

interface Props {
  title: string;
  why?: string;
  progress?: number; // 0..1
  onBack?: () => void;
  children: ReactNode;
}

// Общая рамка шага онбординга: прогресс, назад, заголовок, "почему
// спрашиваем" — buttons-first (newlife-product: только кнопки).
export function StepShell({ title, why, progress, onBack, children }: Props) {
  const { t } = useI18n();
  return (
    <div className="ob">
      {typeof progress === "number" && (
        <div className="ob__progress">
          <div className="ob__progress-bar" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      )}
      {onBack && (
        <button className="ob__back" onClick={onBack} aria-label={t("common.back")}>
          ←
        </button>
      )}
      <h1>{title}</h1>
      {why && <p className="ob__why">{why}</p>}
      {children}
    </div>
  );
}
