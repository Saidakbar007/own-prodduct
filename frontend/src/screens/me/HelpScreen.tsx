import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getHelp } from "../../api/profile";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import "./HelpScreen.css";

// Экран помощи (app/routers/profile.py::help_page) — те же два всегда
// видимых номера (103/112), плюс HELPLINE_UZ, если задан в .env. Нет
// автоматического срабатывания при стрессе ≥4 семь дней подряд (детектор
// есть в app/newlife/methods.py, но ни один живой роут его не вызывает —
// честно зафиксировано в DECISIONS.md, не выдумываем триггер).
export function HelpScreen() {
  const navigate = useNavigate();
  const load = useCallback(() => getHelp(), []);
  const { status, data, reload } = useScreenState(load);

  return (
    <div className="help-screen">
      <button className="help-screen__back" onClick={() => navigate(-1)}>
        ← Назад
      </button>
      <h1>Нужна помощь</h1>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <>
            <a className="help-screen__card" href="tel:103">
              <div>
                <strong>Скорая помощь</strong>
                <p>Угроза жизни и здоровью</p>
              </div>
              <span className="help-screen__number">103</span>
            </a>
            <a className="help-screen__card" href="tel:112">
              <div>
                <strong>Экстренные службы</strong>
                <p>Единый номер экстренных служб</p>
              </div>
              <span className="help-screen__number">112</span>
            </a>
            {data.helpline_uz && (
              <a className="help-screen__card" href={`tel:${data.helpline_uz}`}>
                <div>
                  <strong>Психологическая помощь</strong>
                  <p>Поговорить со специалистом</p>
                </div>
                <span className="help-screen__number">{data.helpline_uz}</span>
              </a>
            )}
            <p className="help-screen__disclaimer">Это не медицинская рекомендация и не диагностика.</p>
          </>
        )}
      </ScreenState>
    </div>
  );
}
