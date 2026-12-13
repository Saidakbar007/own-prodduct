import { useCallback } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { getGoalDetail, postLadderAdvance, postLadderSkip } from "../../api/goals";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./GoalDetailScreen.css";

export function GoalDetailScreen() {
  const { seasonId } = useParams<{ seasonId: string }>();
  const navigate = useNavigate();
  const { t } = useI18n();
  const id = Number(seasonId);
  const load = useCallback(() => getGoalDetail(id), [id]);
  const { status, data, reload } = useScreenState(load);

  if (data?.finished) {
    return <Navigate to={`/season/${id}/reveal`} replace />;
  }

  return (
    <div className="goal-detail-screen">
      <button className="goal-detail-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <>
            <h1>{data.title}</h1>
            <div className="goal-detail-screen__card">
              <p>{t("goals.day_of", { current: data.today_number, total: data.length_days })}</p>
              <p>{t("goal.forecast", { value: data.forecast })}</p>

              {data.sparkline?.has_data && (
                <svg className="goal-detail-screen__sparkline" viewBox="0 0 280 48" preserveAspectRatio="none">
                  <path className="goal-detail-screen__sparkline-area" d={data.sparkline.area} />
                  <path className="goal-detail-screen__sparkline-line" d={data.sparkline.line} />
                  {data.sparkline.last_x != null && data.sparkline.last_y != null && (
                    <circle className="goal-detail-screen__sparkline-dot" cx={data.sparkline.last_x} cy={data.sparkline.last_y} r={4} />
                  )}
                </svg>
              )}
            </div>

            {data.roadmap && (
              <div className="goal-detail-screen__card">
                <p className="goal-detail-screen__eyebrow">
                  {t("goal.roadmap_label", { current: data.roadmap.current_number, total: data.roadmap.total })}
                </p>
                {data.roadmap.steps.map((step, i) => (
                  <div key={i} className={"goal-detail-screen__step goal-detail-screen__step--" + step.status}>
                    <strong>{step.title}</strong>
                    <span>{step.days_label}</span>
                  </div>
                ))}
              </div>
            )}

            {data.ladder && (
              <div className="goal-detail-screen__card">
                <p className="goal-detail-screen__eyebrow">
                  {t("goal.ladder_label", { current: data.ladder.current_number, total: data.ladder.total })}
                </p>
                <p>{data.ladder.rungs[data.ladder.current_index]?.title}</p>
                <div className="goal-detail-screen__row">
                  <button
                    onClick={async () => {
                      await postLadderSkip(id);
                      reload();
                    }}
                  >
                    {t("goal.ladder_skip")}
                  </button>
                  <button
                    onClick={async () => {
                      await postLadderAdvance(id);
                      reload();
                    }}
                  >
                    {t("common.done_action")}
                  </button>
                </div>
              </div>
            )}

            {data.guide && (
              <div className="goal-detail-screen__card">
                <p className="goal-detail-screen__eyebrow">{t("goal.guide_label")}</p>
                {data.guide.steps.map((s, i) => (
                  <p key={i} className="goal-detail-screen__guide-line">
                    {s}
                  </p>
                ))}
              </div>
            )}

            <button className="goal-detail-screen__measure" onClick={() => navigate("/measure")}>
              {t("today.record_measure")}
            </button>
          </>
        )}
      </ScreenState>
    </div>
  );
}
