import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getMethods } from "../../api/profile";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./MethodsScreen.css";

export function MethodsScreen() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getMethods(), []);
  const { status, data, reload } = useScreenState(load);

  return (
    <div className="methods-screen">
      <button className="methods-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <h1>{t("methods.title")}</h1>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <>
            <p className="methods-screen__eyebrow">{t("methods.catalog_label")}</p>
            <div className="methods-screen__card">
              {data.methods.map((m) => (
                <div className="methods-screen__row" key={m.id}>
                  <span>{m.name}</span>
                  <span className="methods-screen__muted">{m.source}</span>
                </div>
              ))}
            </div>

            <p className="methods-screen__eyebrow">{t("methods.sources_label")}</p>
            <div className="methods-screen__card methods-screen__card--flat">
              {data.sources.map((s, i) => (
                <div className="methods-screen__row" key={i}>
                  <span>{s.source}</span>
                  <a className="methods-screen__muted" href={s.source_url} target="_blank" rel="noreferrer">
                    {t("methods.source_link")}
                  </a>
                </div>
              ))}
            </div>
          </>
        )}
      </ScreenState>
    </div>
  );
}
