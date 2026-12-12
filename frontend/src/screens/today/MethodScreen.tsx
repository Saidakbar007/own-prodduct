import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getMethodCurrent, type MethodCurrentOut } from "../../api/method";
import { logHabit } from "../../api/habits";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./MethodScreen.css";

// Карточка метода дня (§9) — сейчас единственный живой детектор
// "не пропускай дважды" (см. app/routers/api_v1/method.py). Остальные
// методы каталога встроены в другие экраны, не показываются здесь.
export function MethodScreen() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getMethodCurrent(), []);
  const { status, data, reload } = useScreenState<MethodCurrentOut>(load, (d) => !d.available);

  return (
    <div className="method-screen">
      <button className="method-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <ScreenState
        status={status}
        onRetry={reload}
        emptyBody={<p className="method-screen__empty">{t("method.empty")}</p>}
      >
        {data && data.available && (
          <>
            <p className="method-screen__eyebrow">{t("method.header", { name: data.name ?? "" })}</p>
            <div className="method-screen__card">
              <p>
                {t("method.body", { minimal: data.minimal_version ?? "", habit: data.habit_title ?? "" })}
              </p>
              <p className="method-screen__source">{t("method.source", { source: data.source ?? "" })}</p>
            </div>
            <button
              className="method-screen__primary"
              onClick={async () => {
                await logHabit(data.habit_id!, "minimal");
                navigate("/today");
              }}
            >
              {t("method.do_minimal")}
            </button>
          </>
        )}
      </ScreenState>
    </div>
  );
}
