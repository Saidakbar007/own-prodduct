import { lazy, Suspense, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getWheel, type WheelOut } from "../../api/profile";
import { getToday, type TodayOut } from "../../api/today";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { hasWebGL, prefersReducedMotion } from "../../three/webgl";
import { FlatWheel } from "../../three/fallback/FlatWheel";
import { useEffectsStore } from "../../state/effects";
import { useI18n } from "../../i18n";
import { spherePath } from "../../routes";
import "./UniverseScreen.css";

const Universe = lazy(() => import("../../three/Universe").then((m) => ({ default: m.Universe })));

interface Combined {
  wheel: WheelOut;
  today: TodayOut;
}

async function loadCombined(): Promise<Combined> {
  const [wheel, today] = await Promise.all([getWheel(), getToday()]);
  return { wheel, today };
}

export function UniverseScreen() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const load = useCallback(() => loadCombined(), []);
  const { status, data, reload } = useScreenState<Combined>(load, (d) => d.wheel.spheres.length === 0);
  const [showList, setShowList] = useState(false);
  const effectsEnabled = useEffectsStore((s) => s.effectsEnabled);

  const use3d = effectsEnabled && hasWebGL() && !prefersReducedMotion();

  const openSphere = (id: string) => navigate(spherePath(id));

  return (
    <div className="universe-screen">
      <button className="universe-screen__back" onClick={() => navigate(-1)} aria-label={t("universe.back")}>
        ←
      </button>
      <button className="universe-screen__list-toggle" onClick={() => setShowList((v) => !v)}>
        {t("universe.list_spheres")}
      </button>

      <ScreenState status={status} onRetry={reload}>
        {data && (
          <>
            {use3d ? (
              <Suspense fallback={<div className="universe-screen__loading">{t("common.loading")}</div>}>
                <Universe
                  spheres={data.wheel.spheres}
                  energy={data.today.checkin ? data.today.checkin.energy / 5 : 0.5}
                  stress={data.today.checkin ? data.today.checkin.stress / 5 : 0.2}
                  onOpenSphere={openSphere}
                />
              </Suspense>
            ) : (
              <FlatWheel spheres={data.wheel.spheres} onOpenSphere={openSphere} />
            )}

            {showList && (
              <div className="universe-screen__sheet">
                <ul>
                  {data.wheel.spheres.map((s) => (
                    <li key={s.id}>
                      <button onClick={() => openSphere(s.id)}>
                        <span className="universe-screen__swatch" style={{ background: s.color }} />
                        {s.name} · {t("universe.level")} {s.level ?? "—"}
                        {!s.live && <em> ({t("universe.soon_badge")})</em>}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </ScreenState>
    </div>
  );
}
