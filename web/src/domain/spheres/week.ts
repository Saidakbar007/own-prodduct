/** Неделя человека и свободные места в ней. Минуты считаем от понедельника 00:00, поэтому ночная смена и поздний отбой не особый случай. */
import { MIN_ROOM } from './weights';
import type { Block, Life, Moment } from './types';

export const DAY = 1440;
const WEEK = 7 * DAY;
export interface Span { from: number; to: number }
export interface Busy extends Span { kind: 'sleep' | 'study' | 'work' | 'ride' | 'train' }
/** Место в дне: from и to в минутах от начала этого дня, может быть больше 1440 для позднего отбоя. */
export interface Room extends Span { day: number; moment: Moment }
export interface Train { days: number[]; time: number; min: number }

export const clock = (m: number) => { const x = ((Math.round(m) % DAY) + DAY) % DAY; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
export const minutesOf = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
/** Посменно, а расписание не назвали: ко времени суток ничего не привязываем. */
export const floating = (l: Life) => l.busy.includes('shifts') && !l.blocks.length;

const lateBed = (l: Life) => (l.bed < DAY / 2 ? l.bed + DAY : l.bed);
export const sleepLen = (l: Life) => Math.min(600, Math.max(240, (l.up + DAY - lateBed(l) + DAY) % DAY || 480));

const days = (blocks: Block[], d: number) => blocks.filter((b) => b.day === d).sort((a, b) => a.from - b.from);
/** Сон ночи d: начало в минутах от начала дня d. После ночной смены он сдвигается на утро. */
function night(l: Life, d: number): Span {
  const len = sleepLen(l);
  const shift = days(l.blocks, d).at(-1);
  const from = lateBed(l);
  const home = shift ? shift.to + (l.ride.by === 'none' ? 0 : l.ride.min) + 30 : 0;
  // Занят до позднего вечера: ложимся после дороги домой, а встаём не позже, чем пора выходить.
  const start = Math.max(from, home);
  const next = days(l.blocks, (d + 1) % 7)[0];
  const leave = next ? next.from + DAY - (l.ride.by === 'none' ? 0 : l.ride.min) - 30 : Infinity;
  return { from: start, to: Math.max(start + 60, Math.min(start === from ? l.up + DAY : start + len, leave)) };
}
/** Занятое время дня d в его минутах, вместе с хвостами соседних дней. */
export function busyOf(l: Life, train: Train | null): Busy[] {
  const out: Busy[] = [];
  for (let d = 0; d < 7; d++) {
    const base = d * DAY;
    const n = night(l, d);
    out.push({ from: base + n.from, to: base + n.to, kind: 'sleep' });
    const list = days(l.blocks, d);
    for (const b of list) out.push({ from: base + b.from, to: base + b.to, kind: b.kind });
    if (list.length && l.ride.by !== 'none' && l.ride.min) {
      out.push({ from: base + list[0].from - l.ride.min, to: base + list[0].from, kind: 'ride' });
      out.push({ from: base + list.at(-1)!.to, to: base + list.at(-1)!.to + l.ride.min, kind: 'ride' });
    }
    if (train?.days.includes(d)) out.push({ from: base + train.time, to: base + train.time + train.min, kind: 'train' });
  }
  // Неделя замкнута: воскресная ночь кончается в понедельник.
  return out.flatMap((b) => (b.to > WEEK ? [b, { ...b, from: b.from - WEEK, to: b.to - WEEK }] : b.from < 0 ? [b, { ...b, from: b.from + WEEK, to: b.to + WEEK }] : [b])).sort((a, b) => a.from - b.from);
}
const free = (s: Span, busy: Span[]): Span[] => busy.reduce<Span[]>((list, b) => list.flatMap((x) => (b.to <= x.from || b.from >= x.to ? [x] : [{ from: x.from, to: b.from }, { from: b.to, to: x.to }].filter((y) => y.to - y.from >= MIN_ROOM))), [s]);

const PEAK = { morning: 9 * 60, day: 13 * 60, evening: 18 * 60 + 30 };
/** Все свободные места недели по моментам. Одно и то же время может подходить двум моментам. */
export function roomsOf(l: Life, train: Train | null): Room[] {
  const busy = busyOf(l, train);
  const out: Room[] = [];
  for (let d = 0; d < 7; d++) {
    const base = d * DAY;
    const add = (moment: Moment, from: number, to: number) => {
      for (const s of free({ from: base + from, to: base + to }, busy)) out.push({ day: d, moment, from: s.from - base, to: s.to - base });
    };
    const before = night(l, (d + 6) % 7);
    const up = before.to - DAY;
    const bed = night(l, d).from;
    const list = days(l.blocks, d);
    const hands = l.ride.by === 'transit' || l.ride.by === 'passenger' ? 'ride' : l.ride.by === 'walk' ? 'walk' : null;
    if (list.length && hands && l.ride.min >= MIN_ROOM) {
      for (const from of [list[0].from - l.ride.min, list.at(-1)!.to]) {
        // Человек с двумя работами может ехать прямо со смены: такую дорогу не занимаем дважды.
        if (!busy.some((b) => b.kind !== 'ride' && b.from < base + from + l.ride.min && b.to > base + from)) out.push({ day: d, moment: hands, from, to: from + l.ride.min });
      }
    }
    add('wake', up + 10, up + 70);
    list.slice(1).forEach((b, i) => { if (b.from - list[i].to >= MIN_ROOM) add('gap', list[i].to, b.from); });
    if (list.length) {
      const home = list.at(-1)!.to + (l.ride.by === 'none' ? 0 : l.ride.min) + 20;
      if (home < bed - 60) add('after', home, Math.min(home + 120, bed - 60));
    } else add('weekend', up + 60, bed - 90);
    const peak = l.peak ? PEAK[l.peak] : list.length ? PEAK.evening : PEAK.day;
    if (peak < bed - 60) add('free', Math.max(up + 30, peak), bed - 60);
    add('free', up + 30, bed - 60);
    add('evening', Math.max(up + 60, bed - 180), bed - 50);
    add('bed', bed - 45, bed - 5);
  }
  return out;
}
export const overlaps = (a: Span, b: Span) => a.from < b.to && b.from < a.to;
/** Сколько свободного времени в день, кроме сна, дел и дороги за рулём. */
export function freeByDay(l: Life, train: Train | null): number[] {
  const busy = busyOf(l, train).filter((b) => b.kind !== 'ride' || !['transit', 'passenger', 'walk'].includes(l.ride.by));
  return Array.from({ length: 7 }, (_, d) => free({ from: d * DAY, to: (d + 1) * DAY }, busy).reduce((n, s) => n + s.to - s.from, 0));
}
