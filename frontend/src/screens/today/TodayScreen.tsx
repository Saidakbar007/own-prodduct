import { useCallback, useState } from "react";
import { Navigate } from "react-router-dom";
import { getToday, postCheckin, postRecoveryDecline, postRecoveryStart, type TodayOut } from "../../api/today";
import { logHabit, logBadHabitSlip } from "../../api/habits";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import { haptic } from "../../hooks/useTelegram";
import "./TodayScreen.css";

const SCALE = [1, 2, 3, 4, 5];

export function TodayScreen() {
  const { t } = useI18n();
  const load = useCallback(() => getToday(), []);
  const { status, data, reload } = useScreenState<TodayOut>(load);
  const [energy, setEnergy] = useState(3);
  const [stress, setStress] = useState(3);
  const [mood, setMood] = useState(3);

  if (data?.onboarding_required) return <Navigate to="/onboarding" replace />;

  return (
    <ScreenState status={status} onRetry={reload}>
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

          {data.in_recovery && (
            <div className="today-screen__card today-screen__card--recovery">
              <p>Режим восстановления включён — минимальная версия плана, без штрафов.</p>
            </div>
          )}

          {!data.in_recovery && data.offer_recovery && (
            <div className="today-screen__card">
              <p>Похоже, пропуск случился. Включить мягкий режим восстановления?</p>
              <div className="today-screen__row">
                <button
                  className="today-screen__btn"
                  onClick={async () => {
                    await postRecoveryStart();
                    reload();
                  }}
                >
                  Включить
                </button>
                <button
                  className="today-screen__btn today-screen__btn--ghost"
                  onClick={async () => {
                    await postRecoveryDecline();
                    reload();
                  }}
                >
                  Не сейчас
                </button>
              </div>
            </div>
          )}

          {data.checkin ? (
            <div className="today-screen__card">
              <p>
                Энергия {data.checkin.energy} · Стресс {data.checkin.stress} · Настроение {data.checkin.mood}
              </p>
            </div>
          ) : (
            <div className="today-screen__card">
              <p className="today-screen__eyebrow">Энергия</p>
              <Scale value={energy} onPick={setEnergy} />
              <p className="today-screen__eyebrow">Стресс</p>
              <Scale value={stress} onPick={setStress} />
              <p className="today-screen__eyebrow">Настроение</p>
              <Scale value={mood} onPick={setMood} />
              <button
                className="today-screen__btn"
                onClick={async () => {
                  haptic();
                  await postCheckin(energy, stress, mood);
                  reload();
                }}
              >
                Отметить чек-ин
              </button>
            </div>
          )}

          {!!data.good_habits?.length && (
            <div className="today-screen__card">
              <p className="today-screen__eyebrow">Привычки сегодня</p>
              {data.good_habits.map((h) => (
                <div className="today-screen__row" key={h.id}>
                  <span>{h.title}</span>
                  {h.today_status ? (
                    <span className="today-screen__done">{h.today_status === "done" ? "Сделал" : "Минимум"}</span>
                  ) : (
                    <span className="today-screen__row-actions">
                      <button
                        className="today-screen__chip"
                        onClick={async () => {
                          haptic();
                          await logHabit(h.id, "done");
                          reload();
                        }}
                      >
                        Сделал
                      </button>
                      <button
                        className="today-screen__chip"
                        onClick={async () => {
                          await logHabit(h.id, "minimal");
                          reload();
                        }}
                      >
                        Минимум
                      </button>
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {!!data.bad_habits?.length && (
            <div className="today-screen__card">
              <p className="today-screen__eyebrow">Вредные привычки</p>
              {data.bad_habits.map((h) => (
                <div className="today-screen__row" key={h.id}>
                  <span>
                    {h.title} · чисто {h.clean_days} д.
                  </span>
                  <button
                    className="today-screen__chip"
                    onClick={async () => {
                      await logBadHabitSlip(h.id);
                      reload();
                    }}
                  >
                    Был срыв
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </ScreenState>
  );
}

function Scale({ value, onPick }: { value: number; onPick: (v: number) => void }) {
  return (
    <div className="today-screen__scale">
      {SCALE.map((v) => (
        <button
          key={v}
          className={"today-screen__scale-item" + (v === value ? " today-screen__scale-item--on" : "")}
          onClick={() => onPick(v)}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
