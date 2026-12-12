import { useCallback } from "react";
import { Link } from "react-router-dom";
import { getGoalsHub, type GoalsTile } from "../../api/goals";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import { UNIVERSE_PATH } from "../../routes";
import "../me/WheelLink.css";
import "./GoalsScreen.css";

export function GoalsScreen() {
  const { t } = useI18n();
  const load = useCallback(() => getGoalsHub(), []);
  const { status, data, reload } = useScreenState<{ tiles: GoalsTile[] }>(load);

  return (
    <div className="screen-with-wheel-link">
      <h1>{t("nav.goals")}</h1>
      <Link className="wheel-link" to={UNIVERSE_PATH}>
        {t("universe.open_wheel")}
      </Link>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <div className="goals-screen__grid">
            {data.tiles.map((tile) => (
              <Link key={tile.id} className={"goals-screen__tile" + (tile.active ? "" : " goals-screen__tile--dim")} to={`/goals/${tile.id}`}>
                <span className="goals-screen__dot" style={{ background: tile.color }} />
                {tile.name}
              </Link>
            ))}
          </div>
        )}
      </ScreenState>
    </div>
  );
}
