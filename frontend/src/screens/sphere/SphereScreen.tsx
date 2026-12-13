import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getSphere, type SphereOut } from "../../api/sphere";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./SphereScreen.css";

// Экран сферы — обычный полноэкранный HTML-экран, не часть 3D-сцены
// (newlife-universe §Поведение). С INTEGRATE.md контент есть для всех 11
// сфер (content/sphere_pages/*.yaml через GET /api/v1/sphere/{id}, поле
// `page`) — заглушки "скоро" у 8 сфер убраны. Роудмап+guide по активному
// сезону (app/routers/season.py::_build_roadmap) по-прежнему есть только
// для body/mind/energy — показываем ДОПОЛНИТЕЛЬНО, поверх page, когда есть
// активный сезон (INTEGRATE.md п.3: существующая логика прогресса главная,
// YAML только достраивает тексты). Все разделы макета (этапы/задача дня/
// как делать/ошибки/прогноз/источники) — одним скроллом, без переключателя
// вкладок figma.html (решение, см. DECISIONS.md).
export function SphereScreen() {
  const { sphereId } = useParams<{ sphereId: string }>();
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getSphere(sphereId!), [sphereId]);
  const { status, data, reload } = useScreenState<SphereOut>(load);
  const page = data?.page;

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
            {page && <p className="sphere-screen__level-rule">{page.level_rule}</p>}

            {!page && (
              <>
                <p className="sphere-screen__soon">{t("common.soon")}</p>
                <p className="sphere-screen__body-text">{t("common.soon_body")}</p>
              </>
            )}

            {data.has_active_season && data.roadmap && (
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

            {data.has_active_season && data.guide && (
              <div className="sphere-screen__card">
                <p className="sphere-screen__eyebrow">{t("goal.guide_label")}</p>
                {data.guide.steps.map((s, i) => (
                  <p key={i} className="sphere-screen__guide-line">
                    {s}
                  </p>
                ))}
              </div>
            )}

            {data.has_active_season && data.season_id && (
              <button className="sphere-screen__goal-link" onClick={() => navigate(`/goal/${data.season_id}`)}>
                {t("sphere.to_goal")}
              </button>
            )}

            {page && (
              <>
                <div className="sphere-screen__card">
                  <p className="sphere-screen__eyebrow">{t("sphere.stages_label")}</p>
                  {page.stages.map((stage) => (
                    <div className="sphere-screen__stage" key={stage.n}>
                      <span className="sphere-screen__stage-n">{stage.n}</span>
                      <div>
                        <strong>{stage.title}</strong>
                        <p className="sphere-screen__stage-criterion">{stage.criterion}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="sphere-screen__card sphere-screen__card--highlight">
                  <p className="sphere-screen__eyebrow">{t("sphere.today_task_label")}</p>
                  <strong>{page.today_task.title}</strong>
                  <p className="sphere-screen__body-text">{page.today_task.detail}</p>
                </div>

                <div className="sphere-screen__card">
                  <p className="sphere-screen__eyebrow">{t("goal.guide_label")}</p>
                  {page.how_to.map((line, i) => (
                    <p key={i} className="sphere-screen__guide-line">
                      {i + 1}. {line}
                    </p>
                  ))}
                </div>

                <div className="sphere-screen__card">
                  <p className="sphere-screen__eyebrow">{t("sphere.mistakes_label")}</p>
                  {page.mistakes.map((line, i) => (
                    <p key={i} className="sphere-screen__guide-line">
                      {line}
                    </p>
                  ))}
                </div>

                <div className="sphere-screen__card">
                  <p className="sphere-screen__eyebrow">{t("sphere.outlook_label")}</p>
                  {page.outlook.items.map((item) => (
                    <div className="sphere-screen__outlook-row" key={item.period}>
                      <span>{t("sphere.outlook_days", { n: item.period })}</span>
                      <b>{item.value}</b>
                    </div>
                  ))}
                  <p className="sphere-screen__outlook-note">{page.outlook.note}</p>
                </div>

                <div className="sphere-screen__card sphere-screen__card--flat">
                  <p className="sphere-screen__eyebrow">{t("sphere.why_label")}</p>
                  <p className="sphere-screen__body-text">{page.why.text}</p>
                  {page.sources.length > 0 && (
                    <ul className="sphere-screen__sources">
                      {page.sources.map((s, i) => (
                        <li key={i}>
                          <a href={s.url} target="_blank" rel="noreferrer">
                            {s.title}
                            {s.year ? `, ${s.year}` : ""}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </ScreenState>
    </div>
  );
}
