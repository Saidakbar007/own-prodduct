import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import ru from "./ru.json";
import uz from "./uz.json";

export type Locale = "ru" | "uz";

const DICTS: Record<Locale, Record<string, string>> = { ru, uz };
const STORAGE_KEY = "newlife.locale";

type Vars = Record<string, string | number | undefined>;

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, vars?: Vars) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function initialLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "uz" ? "uz" : "ru";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const value = useMemo<I18nContextValue>(() => {
    const dict = DICTS[locale];
    return {
      locale,
      setLocale: (next) => {
        localStorage.setItem(STORAGE_KEY, next);
        setLocaleState(next);
      },
      t: (key, vars) => {
        const raw = dict[key] ?? key;
        if (!vars) return raw;
        return raw.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
      },
    };
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n вызван вне I18nProvider");
  return ctx;
}
