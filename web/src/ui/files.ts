import { program } from '../domain/programs';
import { nextTraining, addDays } from '../domain/dates';
import { getState, setState } from '../domain/store';
import { native } from './native';
import type { Plan } from '../domain/types';

const base64 = (b: Blob) => new Promise<string>((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(',')[1]);
  r.onerror = () => no(r.error);
  r.readAsDataURL(b);
});

/** На телефоне открываем «Поделиться», на компьютере скачиваем файл. */
export async function saveFile(name: string, data: string | Blob, type: string): Promise<void> {
  if (native) {
    const [{ Directory, Encoding, Filesystem }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
    const { uri } = await Filesystem.writeFile({ path: name, ...(typeof data === 'string' ? { data, encoding: Encoding.UTF8 } : { data: await base64(data) }), directory: Directory.Cache });
    // Закрытое окно «Поделиться» приходит как ошибка, для нас это обычная отмена.
    await Share.share({ files: [uri] }).catch(() => undefined);
    return;
  }
  const file = new File([data], name, { type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Копия всех данных. Запоминаем, на какой тренировке её сделали, чтобы не напоминать зря. */
export async function saveCopy(): Promise<void> {
  setState((s) => ({ backupAt: s.workouts.length }));
  await saveFile('newlife-kopiya.json', JSON.stringify(getState()), 'application/json');
}

const BYDAY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
const pad = (n: number) => String(n).padStart(2, '0');

export function calendarFile(plan: Plan, now = Date.now()): string {
  const first = new Date(nextTraining(plan.days, addDays(now, -1))!);
  const [h, m] = plan.time.split(':').map(Number);
  const date = `${first.getFullYear()}${pad(first.getMonth() + 1)}${pad(first.getDate())}`;
  const weeks = program(plan.programId).weeks;
  // Без часового пояса: время останется местным в любой стране.
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NewLife//RU', 'BEGIN:VEVENT',
    `UID:${plan.runId}@newlife`,
    `DTSTAMP:${new Date(now).toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART:${date}T${pad(h)}${pad(m)}00`, 'DURATION:PT1H',
    `RRULE:FREQ=WEEKLY;COUNT=${weeks * plan.days.length};BYDAY=${[...plan.days].sort().map((d) => BYDAY[d]).join(',')}`,
    'SUMMARY:Тренировка NewLife',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Скоро тренировка', 'TRIGGER:-PT30M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}
