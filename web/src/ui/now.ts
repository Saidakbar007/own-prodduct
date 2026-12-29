import { useEffect, useState } from 'react';
import { dayKey } from '../domain/practices';

/** Текущее время для экранов по дням. Приложение могли оставить открытым на ночь: утром экран сам переходит на новый день. */
export function useToday(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const wake = () => { if (!document.hidden) setNow(Date.now()); };
    const tick = setInterval(() => setNow((t) => (dayKey(t) === dayKey(Date.now()) && Date.now() - t < 600_000 ? t : Date.now())), 20_000);
    document.addEventListener('visibilitychange', wake);
    addEventListener('focus', wake);
    addEventListener('pageshow', wake);
    return () => { clearInterval(tick); document.removeEventListener('visibilitychange', wake); removeEventListener('focus', wake); removeEventListener('pageshow', wake); };
  }, []);
  return now;
}
