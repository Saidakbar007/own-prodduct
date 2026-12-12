import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getMethods } from "../../api/profile";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import "./MethodsScreen.css";

export function MethodsScreen() {
  const navigate = useNavigate();
  const load = useCallback(() => getMethods(), []);
  const { status, data, reload } = useScreenState(load);

  return (
    <div className="methods-screen">
      <button className="methods-screen__back" onClick={() => navigate(-1)}>
        ← Назад
      </button>
      <h1>Методы и нормы</h1>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <>
            <p className="methods-screen__eyebrow">Методы NewLife</p>
            <div className="methods-screen__card">
              {data.methods.map((m) => (
                <div className="methods-screen__row" key={m.id}>
                  <span>{m.name}</span>
                  <span className="methods-screen__muted">{m.source}</span>
                </div>
              ))}
            </div>

            <p className="methods-screen__eyebrow">Откуда эти нормы</p>
            <div className="methods-screen__card methods-screen__card--flat">
              {data.sources.map((s, i) => (
                <div className="methods-screen__row" key={i}>
                  <span>{s.source}</span>
                  <a className="methods-screen__muted" href={s.source_url} target="_blank" rel="noreferrer">
                    источник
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
