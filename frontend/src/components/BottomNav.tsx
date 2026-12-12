import { NavLink } from "react-router-dom";
import { useI18n } from "../i18n";
import { TAB_ROUTES } from "../routes";
import "./BottomNav.css";

const ICON: Record<string, string> = {
  today: "☀",
  week: "▦",
  goals: "◎",
  habits: "✓",
  me: "☺",
};

export function BottomNav() {
  const { t } = useI18n();
  return (
    <nav className="bottom-nav" aria-label="Основная навигация">
      {TAB_ROUTES.map((tab) => (
        <NavLink
          key={tab.id}
          to={tab.path}
          className={({ isActive }) => "bottom-nav__item" + (isActive ? " bottom-nav__item--active" : "")}
        >
          <span className="bottom-nav__icon" aria-hidden="true">
            {ICON[tab.id]}
          </span>
          <span className="bottom-nav__label">{t(`nav.${tab.id}`)}</span>
        </NavLink>
      ))}
    </nav>
  );
}
