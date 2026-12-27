import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

/**
 * Номер записи в истории браузера лежит в самой записи. Поэтому «Назад» знает, есть ли куда вернуться,
 * даже если сюда пришли по ссылке, кнопкой телефона или после перезагрузки.
 */
type Entry = { n?: number } | null;
const inBrowser = typeof window !== 'undefined';
const mark = (n: number) => history.replaceState({ ...(history.state as Entry), n }, '');
let at = 0;
let replacing = false;
let returning = false;
/** Куда прокручен каждый экран: после «Назад» список открывается на том же месте. */
const places = new Map<number, number>();
if (inBrowser) {
  at = (history.state as Entry)?.n ?? 0;
  mark(at);
  history.scrollRestoration = 'manual';
}
function moved() {
  places.set(at, scrollY);
  const n = (history.state as Entry)?.n;
  returning = n !== undefined && n < at;
  if (n === undefined) {
    at = replacing ? at : at + 1;
    mark(at);
    places.delete(at);
  } else at = n;
  replacing = false;
}
/** Место на экране, к которому вернулись. На новом экране это начало. */
export const place = () => places.get(at) ?? 0;

const read = () => location.hash.replace(/^#\/?/, '');
const subscribe = (l: () => void) => {
  const on = () => { moved(); smooth(l); };
  addEventListener('hashchange', on);
  return () => removeEventListener('hashchange', on);
};
/** Мягкая смена экрана. Где браузер не умеет или анимация отключена, экран меняется сразу. */
function smooth(l: () => void) {
  if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return l();
  document.documentElement.dataset.nav = returning ? 'back' : 'forward';
  const t = document.startViewTransition(() => flushSync(l));
  // Быстрый второй переход прерывает первый, это не ошибка.
  t.ready.catch(() => {});
  t.finished.catch(() => {});
}
/** Части пути после «#/»: #/card/plank даёт ['card', 'plank']. Битый адрес открывает главный экран. */
export function parts(path: string): string[] {
  try { return path ? path.split('/').map(decodeURIComponent) : []; } catch { return []; }
}
export const useRoute = (): string[] => parts(useSyncExternalStore(subscribe, read));

export function go(path: string, replace = false): void {
  if (!replace) { location.hash = `/${path}`; return; }
  if (new URL(`#/${path}`, location.href).hash === location.hash) return;
  replacing = true;
  location.replace(`#/${path}`);
}
/** Назад внутри приложения, а если открыли прямую ссылку, то на запасной экран. */
export function back(fallback = ''): void {
  if (at > 0) history.back(); else go(fallback, true);
}
