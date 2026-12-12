import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getReveal, postNextSeason } from "../../api/goals";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./RevealScreen.css";

// Reveal «до → после» (§7.8) — PNG-карточка отдаётся существующим
// /season/{id}/reveal/card.png (та же cookie-сессия, прямая ссылка, новый
// бэкенд-код не нужен).
export function RevealScreen() {
  const { seasonId } = useParams<{ seasonId: string }>();
  const navigate = useNavigate();
  const { t } = useI18n();
  const id = Number(seasonId);
  const load = useCallback(() => getReveal(id), [id]);
  const { status, data, reload } = useScreenState(load);

  return (
    <div className="reveal-screen">
      <button className="reveal-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <ScreenState status={status} onRetry={reload}>
        {data && !data.finished && <p>{t("reveal.not_finished")}</p>}
        {data && data.finished && (
          <>
            <h1>{t("reveal.title")}</h1>
            {data.card_url && <img className="reveal-screen__card" src={data.card_url} alt={t("reveal.card_alt")} />}
            {data.has_video && data.video_url && (
              <video className="reveal-screen__video" src={data.video_url} controls playsInline />
            )}
            <p className="reveal-screen__phrase">{data.mascot_phrase}</p>
            <button
              className="reveal-screen__next"
              onClick={async () => {
                await postNextSeason(id);
                navigate("/onboarding");
              }}
            >
              {t("reveal.next_season")}
            </button>
          </>
        )}
      </ScreenState>
    </div>
  );
}
