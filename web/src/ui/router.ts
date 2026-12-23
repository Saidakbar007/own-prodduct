import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

let returning = false;
const read = () => location.hash.replace(/^#\/?/, '');
const subscribe = (l: () => void) => {
  const on = () => smooth(l);
  addEventListener('hashchange', on);
  return () => removeEventListener('hashchange', on);
};
/** Мягкая смена экрана. Где браузер не умеет или анимация отключена, экран меняется сразу. */
function smooth(l: () => void) {
  const forward = !returning;
  returning = false;
  if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return l();
  document.documentElement.dataset.nav = forward ? 'forward' : 'back';
  const t = document.startViewTransition(() => flushSync(l));
  // Быстрый второй переход прерывает первый, это не ошибка.
  t.ready.catch(() => {});
  t.finished.catch(() => {});
}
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
  if (depth > 0) { depth--; returning = true; history.back(); } else go(fallback, true);
}
