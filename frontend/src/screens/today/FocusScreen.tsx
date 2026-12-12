import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getFocus, postFocusComplete, type FocusOut } from "../../api/focus";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./FocusScreen.css";

// Таймер фокуса (§F4) — один блок = одно действие дня сезона (как "Сделал"
// на "Сегодня", но через /focus/complete). Отсчёт идёт в браузере, без
// запросов на сервер каждую секунду (ARCHITECTURE.md §3). Досрочная
// остановка засчитывается как минимум (см. DECISIONS.md, та же логика,
// что у старого app/static/focus_timer.js).
export function FocusScreen() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getFocus(), []);
  const { status, data, reload } = useScreenState<FocusOut>(load, (d) => !d.available);
  const [blockMinutes, setBlockMinutes] = useState<number | null>(null);
  const [remainingSec, setRemainingSec] = useState(0);
  const [phrase, setPhrase] = useState<string | null>(null);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (blockMinutes == null) return;
    setRemainingSec(blockMinutes * 60);
    tickRef.current = window.setInterval(() => {
      setRemainingSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [blockMinutes]);

  async function finish() {
    if (blockMinutes == null) return;
    if (tickRef.current) window.clearInterval(tickRef.current);
    const elapsedMinutes = blockMinutes - remainingSec / 60;
    const minimal = remainingSec > 0;
    const res = await postFocusComplete(minimal ? Math.round(elapsedMinutes * 10) / 10 : blockMinutes, minimal);
    setPhrase(res.mascot_phrase);
  }

  const mm = Math.floor(remainingSec / 60);
  const ss = remainingSec % 60;

  return (
    <div className="focus-screen">
      <button className="focus-screen__back" onClick={() => navigate(-1)} aria-label={t("common.close")}>
        ✕
      </button>
      <ScreenState
        status={status}
        onRetry={reload}
        emptyBody={<p className="focus-screen__empty">{t("focus.empty")}</p>}
      >
        {data && data.available && (
          <>
            {phrase ? (
              <div className="focus-screen__done">
                <p>{phrase}</p>
                <button className="focus-screen__primary" onClick={() => navigate("/today")}>
                  {t("focus.to_today")}
                </button>
              </div>
            ) : blockMinutes == null ? (
              <div className="focus-screen__pick">
                <p className="focus-screen__eyebrow">{data.is_breathing ? t("focus.breathing") : t("focus.pick_block")}</p>
                <div className="focus-screen__blocks">
                  {data.block_minutes?.map((m) => (
                    <button key={m} className="focus-screen__block" onClick={() => setBlockMinutes(m)}>
                      {t("common.minutes", { n: m })}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="focus-screen__timer">
                {data.is_breathing && <div className="focus-screen__breath" aria-hidden="true" />}
                <div className="focus-screen__clock">
                  {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
                </div>
                <button className="focus-screen__primary" onClick={finish}>
                  {t("focus.finish")}
                </button>
                <p className="focus-screen__hint">{t("focus.hint")}</p>
              </div>
            )}
          </>
        )}
      </ScreenState>
    </div>
  );
}
