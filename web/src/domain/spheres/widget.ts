/** Что написать на виджете главного экрана. Его видят чужие, поэтому называем только учёбу и тренировку, остальное нейтрально. */
import type { State } from '../types';
import { markOf, method } from './engine';
import { bodyToday } from './person';
import type { Packs } from './types';
import { clock, minutesOf } from './week';

export interface WidgetText { day: string; title: string; sub: string; route: string }
export function widgetText(s: State, packs: Packs, day: string, now: number): WidgetText {
  const none: WidgetText = { day: '', title: '', sub: '', route: '' };
  if (!s.profile || s.profile.age === 'u14') return none;
  const t = s.spheres?.today?.day === day ? s.spheres.today : null;
  const d = new Date(now), minute = d.getHours() * 60 + d.getMinutes();
  const list = (t?.items ?? []).filter((i) => !markOf(s.spheres!, i.id, day)).map((i) => ({
    at: i.at, end: (i.at ?? 0) + i.min, title: (i.sphere === 'study' && method(packs, i)?.title) || 'Дело для себя', min: i.min, route: `method/${i.id}`,
  }));
  const body = bodyToday(s, now);
  // «Совет» мог перенести тренировку: тогда и виджет о ней молчит.
  if (body?.due && s.plan && t?.left == null && !(t?.council && t.council.trainMin === null)) { const at = minutesOf(s.plan.time); list.push({ at, end: at + body.min, title: 'Тренировка', min: t?.council?.trainMin ?? body.min, route: 'train' }); }
  list.sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
  const next = list.find((i) => i.at === null || i.end + 45 > minute) ?? list[0];
  if (next) return { day, title: next.title, sub: [next.at !== null && next.at >= minute && clock(next.at), `${next.min} мин`].filter(Boolean).join(', '), route: next.route };
  return t ? { day, title: 'На сегодня всё', sub: 'Остальное время твоё', route: '' } : none;
}
