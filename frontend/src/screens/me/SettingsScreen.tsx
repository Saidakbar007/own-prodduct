import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMe, postDeleteAccount, postDeletePhotos, postSettings, type MeOut } from "../../api/profile";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import { useThemeStore, type ThemeId } from "../../state/theme";
import "./SettingsScreen.css";

const THEMES: ThemeId[] = ["ice", "blue", "cyberpunk"];
const THEME_LABEL: Record<ThemeId, string> = { ice: "Лёд", blue: "Синий", cyberpunk: "Киберпанк" };

export function SettingsScreen() {
  const navigate = useNavigate();
  const { locale, setLocale } = useI18n();
  const { theme, setTheme } = useThemeStore();
  const load = useCallback(() => getMe(), []);
  const { status, data, reload } = useScreenState<MeOut>(load);
  const [timezone, setTimezone] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  return (
    <div className="settings-screen">
      <button className="settings-screen__back" onClick={() => navigate(-1)}>
        ← Назад
      </button>
      <h1>Настройки</h1>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <>
            <p className="settings-screen__eyebrow">Язык</p>
            <div className="settings-screen__seg">
              <button className={locale === "ru" ? "on" : ""} onClick={() => setLocale("ru")}>
                Русский
              </button>
              <button className={locale === "uz" ? "on" : ""} onClick={() => setLocale("uz")}>
                O‘zbekcha
              </button>
            </div>

            <p className="settings-screen__eyebrow">Тема</p>
            <div className="settings-screen__seg">
              {THEMES.map((id) => (
                <button key={id} className={theme === id ? "on" : ""} onClick={() => setTheme(id)}>
                  {THEME_LABEL[id]}
                </button>
              ))}
            </div>

            <p className="settings-screen__eyebrow">Часовой пояс</p>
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
            {!data.can_change_timezone && <p className="settings-screen__hint">Часовой пояс можно менять не чаще раза в 30 дней.</p>}

            <button
              className="settings-screen__save"
              onClick={async () => {
                await postSettings(locale, timezone ?? data.timezone);
                setSaved(true);
              }}
            >
              Сохранить
            </button>
            {saved && <p className="settings-screen__saved">Сохранено</p>}

            <p className="settings-screen__eyebrow">Данные</p>
            <a className="settings-screen__row-link" href="/profile/export">
              Экспорт моих данных
            </a>
            <button
              className="settings-screen__row-link settings-screen__row-link--button"
              onClick={async () => {
                await postDeletePhotos();
                reload();
              }}
            >
              Удалить мои фото
            </button>
            <DeleteAccount />

            <p className="settings-screen__version">Версия 1.0 · приложение для 18+</p>
          </>
        )}
      </ScreenState>
    </div>
  );
}

function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState(false);

  if (!open) {
    return (
      <button className="settings-screen__danger" onClick={() => setOpen(true)}>
        Удалить все данные
      </button>
    );
  }

  return (
    <div className="settings-screen__danger-form">
      <input type="password" placeholder="Пароль" value={password} onChange={(e) => setPassword(e.target.value)} />
      <label className="settings-screen__confirm">
        <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
        Понимаю, что данные удалятся без возврата
      </label>
      {error && <p className="settings-screen__error">Не получилось. Проверь пароль и галочку.</p>}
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
        Удалить аккаунт навсегда
      </button>
    </div>
  );
}
