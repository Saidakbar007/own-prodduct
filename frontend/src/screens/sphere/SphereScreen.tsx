import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getSphere, type SphereOut } from "../../api/sphere";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./SphereScreen.css";

// Экран сферы — обычный полноэкранный HTML-экран, не часть 3D-сцены
// (newlife-universe §Поведение). Роудмап+guide (app/routers/season.py::
// _build_roadmap) существуют только для 3 из 11 сфер (body/mind/energy) —
// для остальных 8 честно показываем "скоро", без выдуманных этапов/норм
// (ARCHITECTURE.md §3, CLAUDE.md п.8). Даже для живых сфер это не полный
// 1:1 повтор figma.html (там есть "задача на сегодня" и отдельный абзац
// "почему это работает" с конкретным текстом под шаблон — такого текста
// нет в данных, выдумывать не стали, см. DECISIONS.md).
export function SphereScreen() {
  const { sphereId } = useParams<{ sphereId: string }>();
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getSphere(sphereId!), [sphereId]);
  const { status, data, reload } = useScreenState<SphereOut>(load);

  return (
    <div className="sphere-screen">
      <button className="sphere-screen__back" onClick={() => navigate(-1)}>
        ← {t("universe.back")}
      </button>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <div className="sphere-screen__body">
            <span className="sphere-screen__swatch" style={{ background: data.color }} />
            <h1>{data.name}</h1>
            <p>
              {t("universe.level")}: {data.level ?? "—"}
            </p>

            {!data.live && (
              <>
                <p className="sphere-screen__soon">{t("common.soon")}</p>
                <p className="sphere-screen__body-text">{t("common.soon_body")}</p>
              </>
            )}

            {data.live && data.roadmap && (
              <div className="sphere-screen__card">
                <p className="sphere-screen__eyebrow">
                  {t("goal.roadmap_label", { current: data.roadmap.current_number, total: data.roadmap.total })}
                </p>
                {data.roadmap.steps.map((step, i) => (
                  <div key={i} className={"sphere-screen__step sphere-screen__step--" + step.status}>
                    <strong>{step.title}</strong>
                    <span>{step.days_label}</span>
                  </div>
                ))}
              </div>
            )}

            {data.live && data.guide && (
              <div className="sphere-screen__card">
                <p className="sphere-screen__eyebrow">{t("goal.guide_label")}</p>
                {data.guide.steps.map((s, i) => (
                  <p key={i} className="sphere-screen__guide-line">
                    {s}
                  </p>
                ))}
              </div>
            )}

            {data.live && data.season_id && (
              <button className="sphere-screen__goal-link" onClick={() => navigate(`/goal/${data.season_id}`)}>
                {t("sphere.to_goal")}
              </button>
            )}
          </div>
        )}
      </ScreenState>
    </div>
  );
}
