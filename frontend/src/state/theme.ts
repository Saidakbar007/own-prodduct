import { create } from "zustand";

export type ThemeId = "ice" | "blue" | "cyberpunk";

const STORAGE_KEY = "newlife.theme";

function apply(theme: ThemeId) {
  document.documentElement.setAttribute("data-theme", theme);
}

function initial(): ThemeId {
  const saved = localStorage.getItem(STORAGE_KEY) as ThemeId | null;
  return saved === "ice" || saved === "blue" || saved === "cyberpunk" ? saved : "ice";
}

interface ThemeState {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
}

export const useThemeStore = create<ThemeState>((set) => {
  const theme = initial();
  apply(theme);
  return {
    theme,
    setTheme: (theme) => {
      apply(theme);
      localStorage.setItem(STORAGE_KEY, theme);
      set({ theme });
    },
  };
});
