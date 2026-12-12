// Цвета ядра/колец Вселенной берутся из переменных текущей темы
// (frontend/src/styles/tokens.css), а не хардкодятся — тема меняется,
// Вселенная должна следовать (newlife-ui §Темы).
export function themeColor(varName: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return value || fallback;
}

export interface ThemeColors {
  accent: string;
  accent2: string;
}

export function readThemeColors(): ThemeColors {
  return {
    accent: themeColor("--accent", "#8ec5ff"),
    accent2: themeColor("--accent-2", "#bfd8ff"),
  };
}
