import { SystemBars, SystemBarsStyle } from '@capacitor/core';
import { useEffect, useSyncExternalStore } from 'react';
import themes from '../content/themes.json' with { type: 'json' };
import { native } from './native';
import type { Look } from '../domain/types';

const query = matchMedia('(prefers-color-scheme: light)');
const useSystemLight = () =>
  useSyncExternalStore((l) => { query.addEventListener('change', l); return () => query.removeEventListener('change', l); }, () => query.matches);

export function useIsLight(look: Look): boolean {
  const system = useSystemLight();
  return look.mode === 'light' || (look.mode === 'auto' && system);
}

export const accent = (color: Look['color'], light: boolean) => themes[`${color}-${light ? 'light' : 'dark'}`].ac;

export const darkVars = (color: Look['color']) => Object.fromEntries(Object.entries(themes[`${color}-dark`]).map(([k, v]) => [`--${k}`, v]));

export function useTheme(look: Look, forceDark = false): void {
  const light = useIsLight(look) && !forceDark;
  useEffect(() => {
    const t = themes[`${look.color}-${light ? 'light' : 'dark'}`];
    const root = document.documentElement;
    for (const [k, v] of Object.entries(t)) root.style.setProperty(`--${k}`, v);
    root.style.colorScheme = light ? 'light' : 'dark';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.bg);
    if (native) void SystemBars.setStyle({ style: light ? SystemBarsStyle.Light : SystemBarsStyle.Dark });
  }, [look.color, light]);
}
