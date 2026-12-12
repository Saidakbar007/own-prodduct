import { create } from "zustand";

// Ручной выключатель "Эффекты" (newlife-universe §Техника) — третье,
// независимое от hasWebGL()/prefersReducedMotion() условие для показа
// плоского колеса сфер вместо 3D-сцены. Настройки → "Эффекты".
const STORAGE_KEY = "newlife.effects";

function initial(): boolean {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved !== "off";
}

interface EffectsState {
  effectsEnabled: boolean;
  setEffectsEnabled: (on: boolean) => void;
}

export const useEffectsStore = create<EffectsState>((set) => ({
  effectsEnabled: initial(),
  setEffectsEnabled: (on) => {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
    set({ effectsEnabled: on });
  },
}));
