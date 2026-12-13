import { useCallback, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  getToday,
  postCheckin,
  postDayDone,
  postDayMinimal,
  postDayQuestion,
  postDayRescue,
  postRecoveryDecline,
  postRecoveryStart,
  type TodayOut,
} from "../../api/today";
import { logHabit, logBadHabitSlip } from "../../api/habits";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import { haptic } from "../../hooks/useTelegram";
import "./TodayScreen.css";

const SCALE = [1, 2, 3, 4, 5];

export function TodayScreen() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const load = useCallback(() => getToday(), []);
  const { status, data, reload } = useScreenState<TodayOut>(load);
  const [energy, setEnergy] = useState(3);
  const [stress, setStress] = useState(3);
  const [mood, setMood] = useState(3);
  const [dayPhrase, setDayPhrase] = useState<string | null>(null);

  if (data?.onboarding_required) return <Navigate to="/onboarding" replace />;
  // Совсем новый гость (нет cookie-сессии вовсе) получает 401 от
  // /api/v1/today ("no-access"), а не {onboarding_required:true} — у этого
  // SPA нет отдельного экрана входа, единственный путь получить аккаунт —
  // через онбординг. Без этой проверки "/" (ведёт на /today по умолчанию)
  // был тупиком для первого визита: честный, но бесполезный "Нет доступа"
  // вместо перехода к регистрации. Найдено при записи видео Этапа 7.
  if (status === "no-access") return <Navigate to="/onboarding" replace />;

  return (
    <ScreenState status={status} onRetry={reload}>
      {data && (
        <div className="today-screen">
          <h1>{t("nav.today")}</h1>

          {data.season && (
            <div className="today-screen__card">
              <p>{t("today.day_of", { current: data.season.day_number, total: data.season.length_days })}</p>
              <p>{t("today.forecast", { value: data.season.forecast })}</p>

              {dayPhrase && <p className="today-screen__phrase">{dayPhrase}</p>}

              {data.season.day_status === "planned" && data.season.day_kind === "measure" && (
                <button className="today-screen__btn" onClick={() => navigate("/measure")}>
                  {t("today.record_measure")}
                </button>
              )}

              {data.season.day_status === "planned" && data.season.day_kind !== "measure" && data.season.metric_kind === "timer" && (
                <button className="today-screen__btn" onClick={() => navigate("/focus")}>
                  {t("today.start_focus")}
                </button>
              )}

              {data.season.day_status === "planned" && data.season.day_kind !== "measure" && data.season.metric_kind !== "timer" && (
                <div className="today-screen__row">
                  <button
                    className="today-screen__btn"
                    onClick={async () => {
                      haptic();
                      const r = await postDayDone();
                      if (r.redirect === "measure") navigate("/measure");
                      else {
                        setDayPhrase(r.mascot_phrase ?? null);
                        reload();
                      }
                    }}
                  >
                    {t("common.done_action")}
                  </button>
                  <button
                    className="today-screen__btn today-screen__btn--ghost"
                    onClick={async () => {
                      const r = await postDayMinimal();
                      if (r.redirect === "measure") navigate("/measure");
                      else {
                        setDayPhrase(r.mascot_phrase ?? null);
                        reload();
                      }
                    }}
                  >
                    {t("common.minimal_action")}
                  </button>
                </div>
              )}

              {data.season.day_status === "missed" && (
                <button
                  className="today-screen__btn today-screen__btn--ghost"
                  onClick={async () => {
                    const r = await postDayRescue();
                    setDayPhrase(r.mascot_phrase ?? null);
                    reload();
                  }}
                >
                  {t("today.second_chance")}
                </button>
              )}

              {(data.season.day_status === "done" || data.season.day_status === "minimal" || data.season.day_status === "rescued") && (
                <p className="today-screen__done">{t("today.done_today")}</p>
              )}
            </div>
          )}

          {data.day_question && (
            <DayQuestionCard question={data.day_question} onAnswered={reload} />
          )}

          {data.in_recovery && (
            <div className="today-screen__card today-screen__card--recovery">
              <p>{t("today.recovery_active")}</p>
            </div>
          )}

          {!data.in_recovery && data.offer_recovery && (
            <div className="today-screen__card">
              <p>{t("today.recovery_offer")}</p>
              <div className="today-screen__row">
                <button
                  className="today-screen__btn"
                  onClick={async () => {
                    await postRecoveryStart();
                    reload();
                  }}
                >
                  {t("today.recovery_accept")}
                </button>
                <button
                  className="today-screen__btn today-screen__btn--ghost"
                  onClick={async () => {
                    await postRecoveryDecline();
                    reload();
                  }}
                >
                  {t("today.recovery_decline")}
                </button>
              </div>
            </div>
          )}

          {data.checkin ? (
            <div className="today-screen__card">
              <p>{t("today.checkin_summary", { energy: data.checkin.energy, stress: data.checkin.stress, mood: data.checkin.mood })}</p>
            </div>
          ) : (
            <div className="today-screen__card">
              <p className="today-screen__eyebrow">{t("today.energy_label")}</p>
              <Scale value={energy} onPick={setEnergy} />
              <p className="today-screen__eyebrow">{t("today.stress_label")}</p>
              <Scale value={stress} onPick={setStress} />
              <p className="today-screen__eyebrow">{t("today.mood_label")}</p>
              <Scale value={mood} onPick={setMood} />
              <button
                className="today-screen__btn"
                onClick={async () => {
                  haptic();
                  await postCheckin(energy, stress, mood);
                  reload();
                }}
              >
                {t("today.checkin_submit")}
              </button>
            </div>
          )}

          {!!data.good_habits?.length && (
            <div className="today-screen__card">
              <p className="today-screen__eyebrow">{t("today.habits_today")}</p>
              {data.good_habits.map((h) => (
                <div className="today-screen__row" key={h.id}>
                  <span>{h.title}</span>
                  {h.today_status ? (
                    <span className="today-screen__done">{h.today_status === "done" ? t("common.done_action") : t("common.minimal_action")}</span>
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
                        {t("common.done_action")}
                      </button>
                      <button
                        className="today-screen__chip"
                        onClick={async () => {
                          await logHabit(h.id, "minimal");
                          reload();
                        }}
                      >
                        {t("common.minimal_action")}
                      </button>
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {!!data.bad_habits?.length && (
            <div className="today-screen__card">
              <p className="today-screen__eyebrow">{t("today.bad_habits")}</p>
              {data.bad_habits.map((h) => (
                <div className="today-screen__row" key={h.id}>
                  <span>{t("today.bad_habit_row", { title: h.title, days: h.clean_days })}</span>
                  <button
                    className="today-screen__chip"
                    onClick={async () => {
                      await logBadHabitSlip(h.id);
                      reload();
                    }}
                  >
                    {t("habits.slipped")}
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="today-screen__tools">
            <button className="today-screen__tool" onClick={() => navigate("/method")}>
              {t("today.method_of_day")}
            </button>
            <button className="today-screen__tool" onClick={() => navigate("/cards")}>
              {t("today.cards_tool")}
            </button>
          </div>
        </div>
      )}
    </ScreenState>
  );
}

function DayQuestionCard({
  question,
  onAnswered,
}: {
  question: NonNullable<TodayOut["day_question"]>;
  onAnswered: () => void;
}) {
  const { t } = useI18n();
  const [answered, setAnswered] = useState(false);

  if (answered) {
    return (
      <div className="today-screen__card">
        <p className="today-screen__eyebrow">{t("today.question_of_day")}</p>
        <p>{t("today.question_answered")}</p>
      </div>
    );
  }

  return (
    <div className="today-screen__card">
      <p className="today-screen__eyebrow">{t("today.question_of_day")}</p>
      <p>{question.text}</p>
      <div className="today-screen__options">
        {question.options.map((opt, i) => (
          <button
            key={i}
            className="today-screen__chip"
            onClick={async () => {
              await postDayQuestion(question.id, i);
              setAnswered(true);
              onAnswered();
            }}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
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
