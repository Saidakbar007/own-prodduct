import { registerPlugin } from '@capacitor/core';
import { useEffect } from 'react';
import { packsNow } from '../content/spheres';
import { dayNow } from '../domain/spheres/engine';
import { SPHERE_IDS } from '../domain/spheres/types';
import { widgetText } from '../domain/spheres/widget';
import { useStore } from '../domain/store';
import { native } from './native';
import { go } from './router';

/** Свой маленький плагин: android/app/.../NextDeedPlugin.java. На сайте и iPhone его нет. */
const NextDeed = registerPlugin<{ set(x: { day: string; title: string; sub: string; route: string }): Promise<void>; take(): Promise<{ route?: string | null }> }>('NextDeed');
let last = '';

export function useWidget(): void {
  const s = useStore();
  useEffect(() => {
    if (!native) return;
    const send = () => {
      const now = Date.now();
      const text = widgetText(s, packsNow(SPHERE_IDS.filter((id) => packsNow([id]))) ?? {}, dayNow(s.spheres, now), now);
      const key = JSON.stringify(text);
      if (key === last) return;
      last = key;
      NextDeed.set(text).catch((e: unknown) => console.warn('Виджет не обновился', e));
    };
    // Методы догружаются чуть позже записи о плане.
    const t = setTimeout(send, 800);
    const hide = () => { if (document.hidden) send(); };
    document.addEventListener('visibilitychange', hide);
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', hide); };
  }, [s]);
  useEffect(() => {
    if (!native) return;
    const open = () => { if (!document.hidden) void NextDeed.take().then(({ route }) => { if (route) go(route); }).catch(() => {}); };
    open();
    document.addEventListener('visibilitychange', open);
    return () => document.removeEventListener('visibilitychange', open);
  }, []);
}
