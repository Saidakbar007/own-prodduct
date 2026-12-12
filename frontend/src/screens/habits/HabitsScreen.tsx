import { useCallback } from "react";
import { Link } from "react-router-dom";
import { deactivateBadHabit, deactivateHabit, getHabits, logBadHabitSlip, logHabit, type HabitsOut } from "../../api/habits";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import { haptic } from "../../hooks/useTelegram";
import "./HabitsScreen.css";

export function HabitsScreen() {
  const { t } = useI18n();
  const load = useCallback(() => getHabits(), []);
  const { status, data, reload } = useScreenState<HabitsOut>(
    load,
    (d) => d.good.length === 0 && d.bad.length === 0,
  );

  return (
    <ScreenState
      status={status}
      onRetry={reload}
      emptyBody={
        <div className="habits-screen">
          <h1>{t("nav.habits")}</h1>
          <p>Пока нет ни одной привычки.</p>
          <HabitsAddLinks />
        </div>
      }
    >
      {data && (
        <div className="habits-screen">
          <h1>{t("nav.habits")}</h1>
          <p className="habits-screen__eyebrow">Полезные</p>
          {data.good.map((h) => (
            <div className="habits-screen__row" key={h.id}>
              <span>{h.title}</span>
              <span className="habits-screen__row-right">
                <span>{h.streak} 🔥</span>
                {h.today_status ? (
                  <span className="habits-screen__done">{h.today_status === "done" ? "Сделал" : "Минимум"}</span>
                ) : (
                  <>
                    <button
                      className="habits-screen__chip"
                      onClick={async () => {
                        haptic();
                        await logHabit(h.id, "done");
                        reload();
                      }}
                    >
                      Сделал
                    </button>
                    <button
                      className="habits-screen__chip"
                      onClick={async () => {
                        await logHabit(h.id, "minimal");
                        reload();
                      }}
                    >
                      Минимум
                    </button>
                  </>
                )}
                <button
                  className="habits-screen__chip habits-screen__chip--ghost"
                  onClick={async () => {
                    await deactivateHabit(h.id);
                    reload();
                  }}
                >
                  ✕
                </button>
              </span>
            </div>
          ))}

          <p className="habits-screen__eyebrow">Вредные</p>
          {data.bad.map((h) => (
            <div className="habits-screen__row" key={`bad-${h.id}`}>
              <span>{h.title}</span>
              <span className="habits-screen__row-right">
                <span>{h.clean_days} д. чисто</span>
                <button
                  className="habits-screen__chip"
                  onClick={async () => {
                    await logBadHabitSlip(h.id);
                    reload();
                  }}
                >
                  Был срыв
                </button>
                <button
                  className="habits-screen__chip habits-screen__chip--ghost"
                  onClick={async () => {
                    await deactivateBadHabit(h.id);
                    reload();
                  }}
                >
                  ✕
                </button>
              </span>
            </div>
          ))}

          <HabitsAddLinks />
        </div>
      )}
    </ScreenState>
  );
}

function HabitsAddLinks() {
  return (
    <div className="habits-screen__add-row">
      <Link className="habits-screen__add" to="/habits/add">
        + Привычка
      </Link>
      <Link className="habits-screen__add" to="/habits/bad/add">
        + Заменить вредную
      </Link>
    </div>
  );
}
