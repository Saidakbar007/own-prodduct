import { useCallback } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../../i18n";
import { UNIVERSE_PATH } from "../../routes";
import { useThemeStore, type ThemeId } from "../../state/theme";
import { getWheel, postLanguage, type WheelOut } from "../../api/profile";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { MiniWheel } from "../../components/MiniWheel";
import { Icon } from "../../components/icons";
import "./MeScreen.css";

const THEMES: ThemeId[] = ["ice", "blue", "cyberpunk"];

// Собран по docs/mockups/figma.html id=me: аватар+имя, карточка "Колесо
// жизни" с мини-радаром, режим (сегмент), список разделов. Имени/города
// пользователя API пока не отдаёт (api_v1/profile — Этап 5) — честно не
// выдумываем, аватар и подпись общие.
export function MeScreen() {
  const { t } = useI18n();
  const { theme, setTheme } = useThemeStore();
  const load = useCallback(() => getWheel(), []);
  const { status, data, reload } = useScreenState<WheelOut>(load);

  return (
    <div className="me-screen">
      <div className="me-screen__eyebrow">{t("me.profile")}</div>
      <h1>{t("nav.me")}</h1>

      <div className="me-screen__identity">
        <div className="me-screen__avatar">
          <Icon name="me" size={28} />
        </div>
      </div>

      <ScreenState status={status} onRetry={reload}>
        {data && (
          <Link className="me-screen__wheel-card" to={UNIVERSE_PATH}>
            <div className="me-screen__wheel-card-head">
              <span className="eyb">{t("universe.open_wheel")}</span>
              <span className="me-screen__open">
                {t("me.open")} <Icon name="next" size={14} />
              </span>
            </div>
            <MiniWheel spheres={data.spheres} size={220} />
          </Link>
        )}
      </ScreenState>

      <div className="me-screen__eyebrow">{t("me.mode")}</div>
      <div className="me-screen__segment">
        <div className="me-screen__segment-item me-screen__segment-item--on">{t("me.mode_normal")}</div>
        <div className="me-screen__segment-item me-screen__segment-item--soon">
          {t("me.mode_recovery")} <span className="me-screen__soon-tag">{t("common.soon")}</span>
        </div>
      </div>

      <div className="me-screen__card">
        <MeRow icon="users" label={t("me.commitments")} />
        <MeRow icon="users" label={t("me.team")} to="/team" />
        <MeRow icon="sun" label={t("me.settings")} to="/settings" />
        <MeRow icon="book" label={t("me.methods")} to="/methods" />
        <MeRow icon="shield" label={t("me.help")} to="/help" />
      </div>

      <div className="me-screen__eyebrow">{t("settings.title")}</div>
      <div className="me-screen__card me-screen__card--settings">
        <label className="me-screen__field">
          <span>{t("settings.theme")}</span>
          <select value={theme} onChange={(e) => setTheme(e.target.value as ThemeId)}>
            {THEMES.map((id) => (
              <option key={id} value={id}>
                {t(`settings.theme_${id}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="me-screen__field">
          <span>{t("me.language_label")}</span>
          <LanguageSelect />
        </label>
      </div>
    </div>
  );
}

function LanguageSelect() {
  const { locale, setLocale } = useI18n();
  return (
    <select
      value={locale}
      onChange={(e) => {
        const next = e.target.value as "ru" | "uz";
        setLocale(next);
        postLanguage(next); // держим серверный язык (translate()) в синхроне с клиентским словарём
      }}
    >
      <option value="ru">Русский</option>
      <option value="uz">O‘zbekcha</option>
    </select>
  );
}

function MeRow({ icon, label, to }: { icon: "users" | "book" | "shield" | "sun"; label: string; to?: string }) {
  const content = (
    <>
      <span className="me-screen__row-icon">
        <Icon name={icon} size={17} />
      </span>
      <span className="me-screen__row-label">{label}</span>
      <span className="me-screen__row-next">
        <Icon name="next" size={16} />
      </span>
    </>
  );

  if (to) {
    return (
      <Link className="me-screen__row" to={to}>
        {content}
      </Link>
    );
  }
  return <div className="me-screen__row me-screen__row--static">{content}</div>;
}
