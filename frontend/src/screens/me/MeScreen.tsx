import { Link } from "react-router-dom";
import { useI18n } from "../../i18n";
import { UNIVERSE_PATH } from "../../routes";
import { useThemeStore, type ThemeId } from "../../state/theme";
import "./WheelLink.css";

const THEMES: ThemeId[] = ["ice", "blue", "cyberpunk"];
const THEME_LABEL: Record<ThemeId, string> = { ice: "Лёд", blue: "Синий", cyberpunk: "Киберпанк" };

export function MeScreen() {
  const { t, locale, setLocale } = useI18n();
  const { theme, setTheme } = useThemeStore();

  return (
    <div className="screen-with-wheel-link">
      <h1>{t("nav.me")}</h1>
      <Link className="wheel-link" to={UNIVERSE_PATH}>
        {t("universe.open_wheel")}
      </Link>

      <p>Тема</p>
      <select value={theme} onChange={(e) => setTheme(e.target.value as ThemeId)}>
        {THEMES.map((id) => (
          <option key={id} value={id}>
            {THEME_LABEL[id]}
          </option>
        ))}
      </select>

      <p>Язык / Til</p>
      <select value={locale} onChange={(e) => setLocale(e.target.value as "ru" | "uz")}>
        <option value="ru">Русский</option>
        <option value="uz">Oʻzbekcha</option>
      </select>
    </div>
  );
}
