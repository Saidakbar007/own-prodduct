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
          <p>{t("habits.empty")}</p>
          <HabitsAddLinks />
        </div>
      }
    >
      {data && (
        <div className="habits-screen">
          <h1>{t("nav.habits")}</h1>
          <p className="habits-screen__eyebrow">{t("habits.good_label")}</p>
          {data.good.map((h) => (
            <div className="habits-screen__row" key={h.id}>
              <span>{h.title}</span>
              <span className="habits-screen__row-right">
                <span>{t("habits.streak", { n: h.streak })}</span>
                {h.today_status ? (
                  <span className="habits-screen__done">{h.today_status === "done" ? t("common.done_action") : t("common.minimal_action")}</span>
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
                      {t("common.done_action")}
                    </button>
                    <button
                      className="habits-screen__chip"
                      onClick={async () => {
                        await logHabit(h.id, "minimal");
                        reload();
                      }}
                    >
                      {t("common.minimal_action")}
                    </button>
                  </>
                )}
                <button
                  className="habits-screen__chip habits-screen__chip--ghost"
                  aria-label={t("common.deactivate")}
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

          <p className="habits-screen__eyebrow">{t("habits.bad_label")}</p>
          {data.bad.map((h) => (
            <div className="habits-screen__row" key={`bad-${h.id}`}>
              <span>{h.title}</span>
              <span className="habits-screen__row-right">
                <span>{t("habits.clean_days", { n: h.clean_days })}</span>
                <button
                  className="habits-screen__chip"
                  onClick={async () => {
                    await logBadHabitSlip(h.id);
                    reload();
                  }}
                >
                  {t("habits.slipped")}
                </button>
                <button
                  className="habits-screen__chip habits-screen__chip--ghost"
                  aria-label={t("common.deactivate")}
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
  const { t } = useI18n();
  return (
    <div className="habits-screen__add-row">
      <Link className="habits-screen__add" to="/habits/add">
        + {t("habits.add_good")}
      </Link>
      <Link className="habits-screen__add" to="/habits/bad/add">
        + {t("habits.add_bad")}
      </Link>
    </div>
  );
}
