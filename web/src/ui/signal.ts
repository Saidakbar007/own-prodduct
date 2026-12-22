import { useEffect } from 'react';

let audio: AudioContext | null = null;
/** Браузер разрешает звук только после касания, поэтому готовим его по кнопке «Подход готов». */
export function primeSound(): void {
  try {
    audio ??= new AudioContext();
    void audio.resume();
  } catch { /* без звука таймер всё равно виден */ }
}
export function signal(): void {
  navigator.vibrate?.([180, 90, 180]);
  if (!audio) return;
  for (const [i, f] of [660, 880].entries()) {
    const o = audio.createOscillator();
    const g = audio.createGain();
    const t = audio.currentTime + i * 0.18;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.32);
  }
}

/** Экран не гаснет, пока открыта тренировка. */
export function useWakeLock(): void {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let gone = false;
    const ask = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const l = await navigator.wakeLock.request('screen');
        if (gone) void l.release(); else lock = l;
      } catch { /* не поддерживается или батарея разряжена */ }
    };
    void ask();
    document.addEventListener('visibilitychange', ask);
    return () => { gone = true; document.removeEventListener('visibilitychange', ask); void lock?.release(); };
  }, []);
}
