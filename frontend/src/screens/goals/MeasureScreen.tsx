import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMeasure, postMeasure, postMeasureAdapt, type MeasureResultOut } from "../../api/goals";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./MeasureScreen.css";

// "Проверка результата" (§7.4) — ввод значения, результат относительно
// графика, предложение адаптации фазы. Фото-доказательство не перенесено
// в новый фронтенд в этот заход (камера/загрузка — честно отмечено как
// отдельная задача, см. DECISIONS.md).
export function MeasureScreen() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getMeasure(), []);
  const { status, data, reload } = useScreenState(load);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<MeasureResultOut | null>(null);

  if (data && !data.has_season) {
    return (
      <div className="measure-screen">
        <button className="measure-screen__back" onClick={() => navigate(-1)}>
          ← {t("common.back")}
        </button>
        <p>{t("measure.no_season")}</p>
      </div>
    );
  }

  return (
    <div className="measure-screen">
      <button className="measure-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <>
            <h1>{t("measure.title")}</h1>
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
                  {t("common.ready")}
                </button>
              </>
            ) : (
              <div className="measure-screen__result">
                <p>{t("measure.value_label", { value: result.value })}</p>
                <p>{t("measure.expected_label", { value: result.expected })}</p>
                <p>{result.mascot_phrase}</p>
                {result.suggested_phase !== result.current_phase && data.season_id && (
                  <div className="measure-screen__row">
                    <button
                      onClick={async () => {
                        await postMeasureAdapt(true, result.suggested_phase);
                        navigate(`/goal/${data.season_id}`);
                      }}
                    >
                      {t("measure.accept_new_pace")}
                    </button>
                    <button
                      onClick={async () => {
                        await postMeasureAdapt(false, result.current_phase);
                        navigate(`/goal/${data.season_id}`);
                      }}
                    >
                      {t("measure.keep_pace")}
                    </button>
                  </div>
                )}
                {result.suggested_phase === result.current_phase && (
                  <button className="measure-screen__submit" onClick={() => navigate(`/goal/${data.season_id}`)}>
                    {t("measure.to_goal")}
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
