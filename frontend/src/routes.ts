// Карта вкладок нижней панели -> маршрутов. Экраны вне вкладок (онбординг,
// Вселенная, сфера и т.д.) регистрируются отдельно в src/app/App.tsx.

export const TAB_ROUTES = [
  { id: "today", path: "/today" },
  { id: "week", path: "/week" },
  { id: "goals", path: "/goals" },
  { id: "habits", path: "/habits" },
  { id: "me", path: "/me" },
] as const;

export type TabId = (typeof TAB_ROUTES)[number]["id"];

export const UNIVERSE_PATH = "/universe";
export const SPHERE_PATH = "/sphere/:sphereId";

export function spherePath(sphereId: string) {
  return `/sphere/${sphereId}`;
}
