import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getWheel, type WheelOut } from "../../api/profile";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./SphereScreen.css";

// Экран сферы — обычный полноэкранный HTML-экран, не часть 3D-сцены
// (newlife-universe §Поведение). Детальный роудмап (app/routers/season.py
// ::season_detail) обёрнут в /api/v1 только на Этапе 5 — здесь честно
// показываем то, что уже есть: название/цвет/уровень из колеса.
export function SphereScreen() {
  const { sphereId } = useParams<{ sphereId: string }>();
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getWheel(), []);
  const { status, data, reload } = useScreenState<WheelOut>(load);
  const sphere = data?.spheres.find((s) => s.id === sphereId);

  return (
    <div className="sphere-screen">
      <button className="sphere-screen__back" onClick={() => navigate(-1)}>
        ← {t("universe.back")}
      </button>
      <ScreenState status={status} onRetry={reload}>
        {sphere && (
          <div className="sphere-screen__body">
            <span className="sphere-screen__swatch" style={{ background: sphere.color }} />
            <h1>{sphere.name}</h1>
            <p>
              {t("universe.level")}: {sphere.level ?? "—"}
            </p>
            {!sphere.live && <p className="sphere-screen__soon">{t("common.soon")}</p>}
            <p className="sphere-screen__body-text">{t("screen.placeholder_body")}</p>
          </div>
        )}
      </ScreenState>
    </div>
  );
}
