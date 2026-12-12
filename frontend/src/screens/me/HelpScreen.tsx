import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getHelp } from "../../api/profile";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./HelpScreen.css";

// Экран помощи (app/routers/profile.py::help_page) — те же два всегда
// видимых номера (103/112), плюс HELPLINE_UZ, если задан в .env. Нет
// автоматического срабатывания при стрессе ≥4 семь дней подряд (детектор
// есть в app/newlife/methods.py, но ни один живой роут его не вызывает —
// честно зафиксировано в DECISIONS.md, не выдумываем триггер).
export function HelpScreen() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getHelp(), []);
  const { status, data, reload } = useScreenState(load);

  return (
    <div className="help-screen">
      <button className="help-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <h1>{t("help.title")}</h1>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <>
            <a className="help-screen__card" href="tel:103">
              <div>
                <strong>{t("help.ambulance_title")}</strong>
                <p>{t("help.ambulance_body")}</p>
              </div>
              <span className="help-screen__number">103</span>
            </a>
            <a className="help-screen__card" href="tel:112">
              <div>
                <strong>{t("help.emergency_title")}</strong>
                <p>{t("help.emergency_body")}</p>
              </div>
              <span className="help-screen__number">112</span>
            </a>
            {data.helpline_uz && (
              <a className="help-screen__card" href={`tel:${data.helpline_uz}`}>
                <div>
                  <strong>{t("help.psych_title")}</strong>
                  <p>{t("help.psych_body")}</p>
                </div>
                <span className="help-screen__number">{data.helpline_uz}</span>
              </a>
            )}
            <p className="help-screen__disclaimer">{t("help.disclaimer")}</p>
          </>
        )}
      </ScreenState>
    </div>
  );
}
