import { useCallback } from "react";
import { getHabits, type HabitsOut } from "../../api/habits";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./HabitsScreen.css";

export function HabitsScreen() {
  const { t } = useI18n();
  const load = useCallback(() => getHabits(), []);
  const { status, data, reload } = useScreenState<HabitsOut>(
    load,
    (d) => d.good.length === 0 && d.bad.length === 0,
  );

  return (
    <ScreenState status={status} onRetry={reload}>
      {data && (
        <div className="habits-screen">
          <h1>{t("nav.habits")}</h1>
          {data.good.map((h) => (
            <div className="habits-screen__row" key={h.id}>
              <span>{h.title}</span>
              <span>{h.streak} 🔥</span>
            </div>
          ))}
          {data.bad.map((h) => (
            <div className="habits-screen__row" key={`bad-${h.id}`}>
              <span>{h.title}</span>
              <span>{h.clean_days} д. чисто</span>
            </div>
          ))}
        </div>
      )}
    </ScreenState>
  );
}
