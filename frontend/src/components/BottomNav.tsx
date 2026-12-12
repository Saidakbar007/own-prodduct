import { NavLink } from "react-router-dom";
import { useI18n } from "../i18n";
import { TAB_ROUTES } from "../routes";
import { Icon } from "./icons";
import "./BottomNav.css";

export function BottomNav() {
  const { t } = useI18n();
  return (
    <nav className="bottom-nav" aria-label={t("common.main_nav")}>
      {TAB_ROUTES.map((tab) => (
        <NavLink
          key={tab.id}
          to={tab.path}
          className={({ isActive }) => "bottom-nav__item" + (isActive ? " bottom-nav__item--active" : "")}
        >
          {({ isActive }) => (
            <>
              <Icon name={tab.id} size={22} strokeWidth={isActive ? 2 : 1.7} className="bottom-nav__icon" />
              <span className="bottom-nav__label">{t(`nav.${tab.id}`)}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
