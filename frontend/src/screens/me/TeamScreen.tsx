import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getTeam, postTeamReact, type TeamOut } from "../../api/team";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./TeamScreen.css";

// "Спорим?" (challenge.py) не обёрнут в api_v1 в этот заход — честно
// отмечено в DECISIONS.md/ARCHITECTURE.md, не показываем выдуманный блок.
export function TeamScreen() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getTeam(), []);
  const { status, data, reload } = useScreenState<TeamOut>(load, (d) => !d.has_season);

  return (
    <div className="team-screen">
      <button className="team-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <h1>{t("team.title")}</h1>
      <ScreenState
        status={status}
        onRetry={reload}
        emptyBody={<p className="team-screen__empty">{t("team.need_season")}</p>}
      >
        {data && data.has_season && (
          <>
            {data.gathering ? (
              <p className="team-screen__gathering">{t("team.gathering")}</p>
            ) : (
              <div className="team-screen__list">
                {data.members?.map((m) => (
                  <div className="team-screen__row" key={m.uid}>
                    <span className="team-screen__avatar">{m.nick[0]}</span>
                    <div className="team-screen__info">
                      <strong>{m.nick}</strong>
                      <span className="team-screen__meta">{t("team.member_meta", { day: m.day_number, streak: m.streak })}</span>
                    </div>
                    {!m.is_me && (
                      <button className="team-screen__react" onClick={() => postTeamReact(m.uid).then(reload)}>
                        👍 {m.reactions_today}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </ScreenState>
    </div>
  );
}
