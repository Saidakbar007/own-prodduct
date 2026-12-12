import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMe, postDeleteAccount, postDeletePhotos, postSettings, type MeOut } from "../../api/profile";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import { useThemeStore, type ThemeId } from "../../state/theme";
import { useEffectsStore } from "../../state/effects";
import "./SettingsScreen.css";

const THEMES: ThemeId[] = ["ice", "blue", "cyberpunk"];

export function SettingsScreen() {
  const navigate = useNavigate();
  const { t, locale, setLocale } = useI18n();
  const { theme, setTheme } = useThemeStore();
  const { effectsEnabled, setEffectsEnabled } = useEffectsStore();
  const load = useCallback(() => getMe(), []);
  const { status, data, reload } = useScreenState<MeOut>(load);
  const [timezone, setTimezone] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  return (
    <div className="settings-screen">
      <button className="settings-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <h1>{t("settings.title")}</h1>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <>
            <p className="settings-screen__eyebrow">{t("settings.language")}</p>
            <div className="settings-screen__seg">
              <button className={locale === "ru" ? "on" : ""} onClick={() => setLocale("ru")}>
                {t("settings.language_ru")}
              </button>
              <button className={locale === "uz" ? "on" : ""} onClick={() => setLocale("uz")}>
                {t("settings.language_uz")}
              </button>
            </div>

            <p className="settings-screen__eyebrow">{t("settings.theme")}</p>
            <div className="settings-screen__seg">
              {THEMES.map((id) => (
                <button key={id} className={theme === id ? "on" : ""} onClick={() => setTheme(id)}>
                  {t(`settings.theme_${id}`)}
                </button>
              ))}
            </div>

            <label className="settings-screen__toggle-row">
              <span>{t("settings.effects")}</span>
              <input
                type="checkbox"
                checked={effectsEnabled}
                onChange={(e) => setEffectsEnabled(e.target.checked)}
                aria-label={t("settings.effects")}
              />
            </label>
            <p className="settings-screen__hint">{t("settings.effects_hint")}</p>

            <p className="settings-screen__eyebrow">{t("settings.timezone")}</p>
            <select
              className="settings-screen__select"
              value={timezone ?? data.timezone}
              disabled={!data.can_change_timezone}
              onChange={(e) => setTimezone(e.target.value)}
            >
              {data.timezone_options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {!data.can_change_timezone && <p className="settings-screen__hint">{t("settings.timezone_cooldown")}</p>}

            <button
              className="settings-screen__save"
              onClick={async () => {
                await postSettings(locale, timezone ?? data.timezone);
                setSaved(true);
              }}
            >
              {t("common.save")}
            </button>
            {saved && <p className="settings-screen__saved">{t("common.saved")}</p>}

            <p className="settings-screen__eyebrow">{t("settings.data")}</p>
            <a className="settings-screen__row-link" href="/profile/export">
              {t("settings.export")}
            </a>
            <button
              className="settings-screen__row-link settings-screen__row-link--button"
              onClick={async () => {
                await postDeletePhotos();
                reload();
              }}
            >
              {t("settings.delete_photos")}
            </button>
            <DeleteAccount />

            <p className="settings-screen__version">{t("settings.version")}</p>
          </>
        )}
      </ScreenState>
    </div>
  );
}

function DeleteAccount() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState(false);

  if (!open) {
    return (
      <button className="settings-screen__danger" onClick={() => setOpen(true)}>
        {t("settings.delete_account")}
      </button>
    );
  }

  return (
    <div className="settings-screen__danger-form">
      <input type="password" placeholder={t("settings.password")} value={password} onChange={(e) => setPassword(e.target.value)} />
      <label className="settings-screen__confirm">
        <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
        {t("settings.delete_confirm_label")}
      </label>
      {error && <p className="settings-screen__error">{t("settings.delete_error")}</p>}
      <button
        className="settings-screen__danger"
        disabled={!password || !confirm}
        onClick={async () => {
          try {
            await postDeleteAccount(password, confirm);
            window.location.href = "/app/today";
          } catch {
            setError(true);
          }
        }}
      >
        {t("settings.delete_forever")}
      </button>
    </div>
  );
}
