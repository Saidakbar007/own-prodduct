import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getGoalsSphere } from "../../api/goals";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./GoalsSphereScreen.css";

// goals -> (эта страница) -> goal: активные сезоны сферы + каталог
// непройденных шаблонов (app/routers/season.py::seasons_sphere).
export function GoalsSphereScreen() {
  const { sphereId } = useParams<{ sphereId: string }>();
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getGoalsSphere(sphereId!), [sphereId]);
  const { status, data, reload } = useScreenState(load, (d) => d.active_cards.length === 0 && d.catalog.length === 0);

  return (
    <div className="goals-sphere-screen">
      <button className="goals-sphere-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <>
            <h1>{data.sphere.name}</h1>
            {data.active_cards.length > 0 && (
              <>
                <p className="goals-sphere-screen__eyebrow">{t("goals.active_seasons")}</p>
                {data.active_cards.map((c) => (
                  <button key={c.id} className="goals-sphere-screen__card" onClick={() => navigate(`/goal/${c.id}`)}>
                    <span>{c.template_id}</span>
                    <span className="goals-sphere-screen__meta">{t("goals.day_of", { current: c.day_number, total: c.length_days })}</span>
                  </button>
                ))}
              </>
            )}
            <p className="goals-sphere-screen__eyebrow">{t("goals.catalog")}</p>
            {data.catalog.length === 0 && <p className="goals-sphere-screen__empty">{t("goals.catalog_empty")}</p>}
            {data.catalog.map((tile) => (
              <div key={tile.id} className="goals-sphere-screen__card">
                <strong>{tile.title}</strong>
                <p className="goals-sphere-screen__meta">{tile.meta.outcome}</p>
                <p className="goals-sphere-screen__meta">{tile.meta.difficulty} · {tile.meta.for_whom}</p>
              </div>
            ))}
          </>
        )}
      </ScreenState>
    </div>
  );
}
