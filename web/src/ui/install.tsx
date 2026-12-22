import { useSyncExternalStore } from 'react';
import { setState, useStore } from '../domain/store';
import { native } from './native';
import { Icon } from './icons';
import { go } from './router';

interface InstallEvent extends Event { prompt: () => Promise<void> }
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferred = e as InstallEvent;
  listeners.forEach((l) => l());
});
addEventListener('appinstalled', () => { deferred = null; listeners.forEach((l) => l()); });

export const useInstallPrompt = () => {
  const event = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => deferred);
  return event && (() => { void event.prompt(); deferred = null; listeners.forEach((l) => l()); });
};

export const isStandalone = () =>
  native || matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function InstallHint() {
  const { installHintHidden } = useStore();
  if (installHintHidden || isStandalone()) return null;
  return (
    <section className="card between hint">
      <Icon n="phone" s={26} />
      <button type="button" className="hint-main" onClick={() => go('settings/install')}><b>Поставь на экран телефона</b><small>Откроется как приложение и будет работать без интернета</small></button>
      <button type="button" className="ib flat" aria-label="Скрыть подсказку" onClick={() => setState({ installHintHidden: true })}><Icon n="x" s={18} /></button>
    </section>
  );
}
