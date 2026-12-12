import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getMethodCurrent, type MethodCurrentOut } from "../../api/method";
import { logHabit } from "../../api/habits";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import "./MethodScreen.css";

// Карточка метода дня (§9) — сейчас единственный живой детектор
// "не пропускай дважды" (см. app/routers/api_v1/method.py). Остальные
// методы каталога встроены в другие экраны, не показываются здесь.
export function MethodScreen() {
  const navigate = useNavigate();
  const load = useCallback(() => getMethodCurrent(), []);
  const { status, data, reload } = useScreenState<MethodCurrentOut>(load, (d) => !d.available);

  return (
    <div className="method-screen">
      <button className="method-screen__back" onClick={() => navigate(-1)}>
        ← Назад
      </button>
      <ScreenState
        status={status}
        onRetry={reload}
        emptyBody={<p className="method-screen__empty">Сейчас ни один метод не сработал — всё идёт по плану.</p>}
      >
        {data && data.available && (
          <>
            <p className="method-screen__eyebrow">Метод · {data.name}</p>
            <div className="method-screen__card">
              <p>
                Один пропуск — случайность. Два подряд — уже новая привычка. Сегодня достаточно минимума:{" "}
                <b>{data.minimal_version}</b> ({data.habit_title}).
              </p>
              <p className="method-screen__source">По мотивам методов саморазвития · {data.source}</p>
            </div>
            <button
              className="method-screen__primary"
              onClick={async () => {
                await logHabit(data.habit_id!, "minimal");
                navigate("/today");
              }}
            >
              Сделать минимум
            </button>
          </>
        )}
      </ScreenState>
    </div>
  );
}
