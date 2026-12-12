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

              {dayPhrase && <p className="today-screen__phrase">{dayPhrase}</p>}

              {data.season.day_status === "planned" && data.season.day_kind === "measure" && (
                <button className="today-screen__btn" onClick={() => navigate("/measure")}>
                  Записать замер
                </button>
              )}

              {data.season.day_status === "planned" && data.season.day_kind !== "measure" && data.season.metric_kind === "timer" && (
                <button className="today-screen__btn" onClick={() => navigate("/focus")}>
                  Начать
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
                    Сделал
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
                    Минимум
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
                  Второй шанс
                </button>
              )}

              {(data.season.day_status === "done" || data.season.day_status === "minimal" || data.season.day_status === "rescued") && (
                <p className="today-screen__done">Сегодня сделано</p>
              )}
            </div>
          )}

          {data.day_question && (
            <DayQuestionCard question={data.day_question} onAnswered={reload} />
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

          <div className="today-screen__tools">
            <button className="today-screen__tool" onClick={() => navigate("/method")}>
              Метод дня
            </button>
            <button className="today-screen__tool" onClick={() => navigate("/cards")}>
              Карточки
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
  const [answered, setAnswered] = useState(false);

  if (answered) {
    return (
      <div className="today-screen__card">
        <p className="today-screen__eyebrow">Вопрос дня</p>
        <p>Спасибо, ответ записан.</p>
      </div>
    );
  }

  return (
    <div className="today-screen__card">
      <p className="today-screen__eyebrow">Вопрос дня</p>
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
