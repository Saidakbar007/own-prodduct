import { useEffect } from "react";

// Обёртка над Telegram WebApp SDK (newlife-ui §Telegram Mini App). Внутри
// обычного браузера (разработка, Chrome) window.Telegram не существует —
// все вызовы безопасно no-op, приложение работает как обычный сайт.

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  BackButton: { show: () => void; hide: () => void; onClick: (cb: () => void) => void; offClick: (cb: () => void) => void };
  HapticFeedback?: { impactOccurred: (style: "light" | "medium" | "heavy") => void; notificationOccurred: (type: "success" | "warning" | "error") => void };
  disableClosingConfirmation?: () => void;
  enableClosingConfirmation?: () => void;
  initData: string;
}

function webApp(): TelegramWebApp | undefined {
  return (window as any).Telegram?.WebApp;
}

export function useTelegramReady() {
  useEffect(() => {
    const tg = webApp();
    tg?.ready();
    tg?.expand();
  }, []);
}

export function useTelegramBackButton(onBack: (() => void) | null) {
  useEffect(() => {
    const tg = webApp();
    if (!tg) return;
    if (!onBack) {
      tg.BackButton.hide();
      return;
    }
    tg.BackButton.show();
    tg.BackButton.onClick(onBack);
    return () => {
      tg.BackButton.offClick(onBack);
      tg.BackButton.hide();
    };
  }, [onBack]);
}

export function haptic(style: "light" | "medium" | "heavy" = "light") {
  webApp()?.HapticFeedback?.impactOccurred(style);
}

export function isInsideTelegram(): boolean {
  return Boolean((window as any).Telegram?.WebApp?.initData);
}
