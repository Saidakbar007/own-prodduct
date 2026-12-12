import { useCallback } from "react";
import { getToday, type TodayOut } from "../../api/today";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./TodayScreen.css";

export function TodayScreen() {
  const { t } = useI18n();
  const load = useCallback(() => getToday(), []);
  const { status, data, reload } = useScreenState<TodayOut>(load, (d) => d.onboarding_required);

  return (
    <ScreenState
      status={status}
      onRetry={reload}
      emptyBody={
        <div>
          <p>{t("common.soon")}: онбординг o1-o12 (Этап 4)</p>
        </div>
      }
    >
      {data && (
        <div className="today-screen">
          <h1>{t("nav.today")}</h1>
          {data.season && (
            <div className="today-screen__card">
              <p>
                День {data.season.day_number} / {data.season.length_days}
              </p>
              <p>Прогноз: {data.season.forecast}</p>
            </div>
          )}
          {data.checkin ? (
            <div className="today-screen__card">
              <p>Энергия {data.checkin.energy} · Стресс {data.checkin.stress}</p>
            </div>
          ) : (
            <div className="today-screen__card">
              <p>Чек-ин ещё не сделан сегодня</p>
            </div>
          )}
        </div>
      )}
    </ScreenState>
  );
}
