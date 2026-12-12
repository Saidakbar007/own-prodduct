import { Link } from "react-router-dom";
import { useI18n } from "../../i18n";
import { UNIVERSE_PATH } from "../../routes";
import "../me/WheelLink.css";

export function GoalsScreen() {
  const { t } = useI18n();
  return (
    <div className="screen-with-wheel-link">
      <h1>{t("nav.goals")}</h1>
      <Link className="wheel-link" to={UNIVERSE_PATH}>
        {t("universe.open_wheel")}
      </Link>
      <p className="screen-with-wheel-link__soon">{t("screen.placeholder_body")}</p>
    </div>
  );
}
