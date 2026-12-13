import { Color } from "three";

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
  core: string;
}

export function readThemeColors(): ThemeColors {
  return {
    accent: themeColor("--accent", "#8ec5ff"),
    accent2: themeColor("--accent-2", "#bfd8ff"),
    core: themeColor("--core-color", "#ffb648"),
  };
}

// Токены темы (--accent-2 в "Льду" #BFD8FF) подобраны для текста/кнопок
// на тёмном фоне и сознательно бледные. Тонкой проволочной линией рядом
// с ярким янтарным ядром такой бледный цвет читается глазом как белый,
// не как "холодный" (владелец явно на это указал). Для 3D-элементов
// поднимаем насыщенность и слегка понижаем светлоту того же оттенка —
// остаётся "цвет темы", но действительно виден как синий/цветной.
export function vividColor(hex: string): Color {
  const c = new Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, Math.max(hsl.s, 0.75), Math.min(Math.max(hsl.l, 0.4), 0.6));
  return c;
}
