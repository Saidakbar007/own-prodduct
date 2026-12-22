import { useEffect } from 'react';
import { wantedReminders } from '../domain/reminders';
import type { State } from '../domain/types';
import { native } from './native';

// Возвращаем модуль, а не сам плагин: у плагина «есть» любой метод, и await принял бы его за промис.
const load = () => import('@capacitor/local-notifications');

export async function askReminders(): Promise<boolean> {
  const { LocalNotifications: n } = await load();
  return (await n.requestPermissions()).display === 'granted';
}

async function sync(times: number[]): Promise<void> {
  const { LocalNotifications: n } = await load();
  const { notifications } = await n.getPending();
  if (notifications.length) await n.cancel({ notifications: notifications.map(({ id }) => ({ id })) });
  if (!times.length) return;
  await n.schedule({
    notifications: times.map((t, i) => ({
      id: i + 1,
      title: 'Тренировка через 30 минут',
      body: 'Всё готово: программа, веса и таймер.',
      schedule: { at: new Date(t), allowWhileIdle: true },
      isExactNotification: false,
    })),
  });
}

let queue = Promise.resolve();

/** Пересобирает напоминания при запуске и когда меняются план или список тренировок. */
export function useReminders(s: State): void {
  const { reminders, plan, workouts, profile } = s;
  useEffect(() => {
    if (!native) return;
    const times = wantedReminders({ reminders, plan, workouts, profile } as State, Date.now());
    // По очереди: быстрые изменения не должны оставить двойные напоминания.
    queue = queue.then(() => sync(times)).catch((e: unknown) => console.error('Напоминания не обновились', e));
  }, [reminders, plan, workouts, profile]);
}
