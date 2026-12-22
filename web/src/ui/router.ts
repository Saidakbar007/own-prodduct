import { useSyncExternalStore } from 'react';

const read = () => location.hash.replace(/^#\/?/, '');
const subscribe = (l: () => void) => {
  addEventListener('hashchange', l);
  return () => removeEventListener('hashchange', l);
};
/** Части пути после «#/»: #/card/plank даёт ['card', 'plank']. */
export function useRoute(): string[] {
  const path = useSyncExternalStore(subscribe, read);
  return path ? path.split('/').map(decodeURIComponent) : [];
}

let depth = 0;
export function go(path: string, replace = false): void {
  if (replace) location.replace(`#/${path}`);
  else { depth++; location.hash = `/${path}`; }
}
/** Назад внутри приложения, а если открыли прямую ссылку, то на запасной экран. */
export function back(fallback = ''): void {
  if (depth > 0) { depth--; history.back(); } else go(fallback, true);
}
