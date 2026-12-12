import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../api/client";

export type ScreenStatus = "loading" | "ready" | "empty" | "error" | "no-access";

interface UseScreenState<T> {
  status: ScreenStatus;
  data: T | null;
  reload: () => void;
}

// Общая машина состояний для экрана: загрузка/пусто/ошибка/нет доступа —
// обязательны на каждом экране (newlife-check). `isEmpty` решает, что
// значит "пусто" для конкретных данных экрана (по умолчанию — null).
export function useScreenState<T>(
  load: () => Promise<T>,
  isEmpty: (data: T) => boolean = () => false,
): UseScreenState<T> {
  const [status, setStatus] = useState<ScreenStatus>("loading");
  const [data, setData] = useState<T | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    load()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setStatus(isEmpty(result) ? "empty" : "ready");
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          setStatus("no-access");
        } else {
          setStatus("error");
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  return { status, data, reload };
}
