import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMeasure, postMeasure, postMeasureAdapt, type MeasureResultOut } from "../../api/goals";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import "./MeasureScreen.css";

// "Проверка результата" (§7.4) — ввод значения, результат относительно
// графика, предложение адаптации фазы. Фото-доказательство не перенесено
// в новый фронтенд в этот заход (камера/загрузка — честно отмечено как
// отдельная задача, см. DECISIONS.md).
export function MeasureScreen() {
  const navigate = useNavigate();
  const load = useCallback(() => getMeasure(), []);
  const { status, data, reload } = useScreenState(load);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<MeasureResultOut | null>(null);

  if (data && !data.has_season) {
    return (
      <div className="measure-screen">
        <button className="measure-screen__back" onClick={() => navigate(-1)}>
          ← Назад
        </button>
        <p>Нет активного сезона для замера.</p>
      </div>
    );
  }

  return (
    <div className="measure-screen">
      <button className="measure-screen__back" onClick={() => navigate(-1)}>
        ← Назад
      </button>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <>
            <h1>Проверка результата</h1>
            <p className="measure-screen__prompt">{data.metric_prompt}</p>

            {!result ? (
              <>
                <input
                  className="measure-screen__input"
                  inputMode="decimal"
                  value={value || (data.prefill_value != null ? String(data.prefill_value) : "")}
                  onChange={(e) => setValue(e.target.value)}
                />
                <p className="measure-screen__unit">{data.metric_unit}</p>
                <button
                  className="measure-screen__submit"
                  disabled={!value.trim() && data.prefill_value == null}
                  onClick={async () => {
                    const v = Number(value || data.prefill_value);
                    const r = await postMeasure(v);
                    setResult(r);
                  }}
                >
                  Готово
                </button>
              </>
            ) : (
              <div className="measure-screen__result">
                <p>Значение: {result.value}</p>
                <p>Ожидалось: {result.expected}</p>
                <p>{result.mascot_phrase}</p>
                {result.suggested_phase !== result.current_phase && data.season_id && (
                  <div className="measure-screen__row">
                    <button
                      onClick={async () => {
                        await postMeasureAdapt(true, result.suggested_phase);
                        navigate(`/goal/${data.season_id}`);
                      }}
                    >
                      Принять новый темп
                    </button>
                    <button
                      onClick={async () => {
                        await postMeasureAdapt(false, result.current_phase);
                        navigate(`/goal/${data.season_id}`);
                      }}
                    >
                      Оставить как есть
                    </button>
                  </div>
                )}
                {result.suggested_phase === result.current_phase && (
                  <button className="measure-screen__submit" onClick={() => navigate(`/goal/${data.season_id}`)}>
                    К цели
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </ScreenState>
    </div>
  );
}
