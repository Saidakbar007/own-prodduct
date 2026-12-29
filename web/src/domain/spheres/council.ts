/** «Совет»: утром три ответа, и наставники договариваются об одном плане на день. Веса и подходы решает только brain.ts. */
import { num, plural } from '../dates';
import { daysLeft } from './ask';
import { isUrgent, markOf, method, plain, type Ctx } from './engine';
import type { Item, Level, Said, SpheresState } from './types';

export interface Morning { sleep: number; energy: number; minutes: number }
/** Тренировка на сегодня. verdict: что скажет проверка из brain.ts, если передать ей сон, силы и время. */
export interface Training { min: number; verdict: (a: { sleep_h: number; energy: number; time: number | null }) => { mode: string; text: string } }
/** Тренировка бывает на 30, 45, 60 минут или как в плане: другого пакет не спрашивает. */
const TIMES = [60, 45, 30];
export const duration = (m: number) => { const h = Math.floor(m / 60), r = m % 60; return [h && `${h} ч`, (r || !h) && `${r} мин`].filter(Boolean).join(' '); };
const low = (m: Morning) => m.sleep <= 5 || m.energy <= 2;

/** Порядок: срок до недели, главная сфера, остальные. */
export function order(s: SpheresState, c: Ctx, items: Item[], day: string): Item[] {
  const n = daysLeft(s.deep, day);
  const rank = (i: Item) => (must(c, i) ? -1 : n !== null && n <= 7 && i.sphere === 'study' ? 0 : i.sphere === s.life.main ? 1 : 2 + s.life.more.indexOf(i.sphere));
  return [...items].sort((a, b) => rank(a) - rank(b));
}
const must = (c: Ctx, i: Item) => { const m = method(c.packs, i); return !!m && isUrgent(m); };
const byTime = (a: Item, b: Item) => (a.at ?? 0) - (b.at ?? 0);
const cut = (c: Ctx, i: Item, level: Level): Item => { const x = Math.min(i.level, level) as Level; const m = method(c.packs, i); return m ? { ...i, level: x, min: m.levels[x].min } : i; };

export function council(was: SpheresState, c: Ctx, day: string, m: Morning, training: Training | null): SpheresState {
  if (!was.today) return was;
  // Ответили второй раз: собираем день заново из полного, а не из уже урезанного.
  const s = was.today.council || was.today.left !== null ? again(was, c, day) : was;
  if (!s.today) return s;
  const said: Said[] = [];
  const todo = s.today.items.filter((i) => !markOf(s, i.id, day));
  const done = s.today.items.filter((i) => markOf(s, i.id, day));
  let list = order(s, c, todo, day);
  // 1. Безопасность: мало сна или сил, значит легче и без нового.
  if (low(m)) {
    const light = list.map((i) => cut(c, i, 0));
    const known = light.filter((i) => must(c, i) || s.runs.find((r) => r.id === i.id)?.marks.some((x) => x.r === 'done'));
    const next = known.length ? known : light.slice(0, 1);
    const why = m.sleep <= 5 ? `сон ${m.sleep === 4 ? 'меньше 5 часов' : '5 часов'}` : 'сил мало';
    if (next.length < list.length || next.some((i, n) => i.min !== list[n]?.min)) said.push({ who: 'calm', text: `${why[0].toUpperCase()}${why.slice(1)}. Сегодня лёгкие версии${next.length < list.length ? ' и ничего нового' : ''}.` });
    list = next;
  }
  // 2. Срок: экзамен меньше чем через неделю берёт время первым.
  const left = daysLeft(s.deep, day);
  const urgent = left !== null && left <= 7;
  const study = list.filter((i) => i.sphere === 'study');
  const room = m.minutes;
  const reserve = urgent ? study.reduce((n, i) => n + i.min, 0) : list.length ? Math.min(...list.map((i) => i.min)) : 0;
  if (urgent && study.length && (training || list.length > study.length)) said.push({ who: 'study', text: left === 0 ? 'Экзамен сегодня. Мои дела первые, новое не учим.' : `Экзамен через ${left} ${plural(left, 'день', 'дня', 'дней')}. Мне первому ${reserve} мин.` });
  // 3. Тренер подстраивает тренировку под остаток времени, нагрузку считает brain.ts.
  let trainMin: number | null = null;
  if (training) {
    const fit = (free: number) => (training.min <= free ? null : TIMES.find((x) => x <= free && x < training.min) ?? 0);
    // Рядом с делом тренировка не помещается: она важнее, дело уступает. Экзамен и врач не уступают.
    const near = fit(room - reserve), time = near === 0 && !urgent && !list.some((i) => must(c, i)) ? fit(room) : near;
    if (time === 0) said.push({ who: 'body', text: 'Полчаса на тренировку сегодня не набирается. Лучше перенести, очередь сохранится.' });
    else {
      const v = training.verdict({ sleep_h: m.sleep, energy: m.energy, time });
      if (v.mode === 'postpone') said.push({ who: 'body', text: 'По сну и силам лучше перенести тренировку на завтра. Очередь сохранится.' });
      else {
        trainMin = time ?? training.min;
        const bits = [time && `беру ${time} минут вместо ${training.min}`, v.mode === 'easy' && 'нагрузку делаю легче'].filter(Boolean).join(', ');
        if (bits) said.push({ who: 'body', text: `${bits[0].toUpperCase()}${bits.slice(1)}.` });
      }
    }
  }
  // 4. Остальное берём по очереди, пока есть минуты.
  let spent = trainMin ?? 0;
  const keep: Item[] = [];
  for (const i of list) {
    const fit = [i, cut(c, i, 0)].find((x) => spent + x.min <= room);
    if (fit) { keep.push(fit); spent += fit.min; }
  }
  const lost = list.length - keep.length;
  const shorter = keep.some((x) => list.find((i) => i.id === x.id)!.min > x.min);
  if (lost || shorter) said.push({ who: s.life.main, text: lost ? `На сегодня ${num(room)} минут. ${lost === 1 ? 'Одно дело убрали' : `Убрали дел: ${lost}`}, на завтра ${lost === 1 ? 'оно не копится' : 'они не копятся'}.` : 'Времени мало, поэтому берём короткие версии.' });
  const gone = todo.filter((i) => !keep.some((k) => k.id === i.id));
  return { ...release(s, gone, day), today: { ...s.today, items: [...done, ...keep].sort(byTime), council: { ...m, said: said.slice(0, 4), trainMin }, left: null } };
}
const without = (r: SpheresState['runs'][number], day: string) => { const marks = r.marks.filter((x) => x.day !== day || x.r !== 'off'); return { marks, from: Math.min(r.from, marks.length) }; };
function again(s: SpheresState, c: Ctx, day: string): SpheresState {
  const back = { ...s, runs: s.runs.map((r) => ({ ...r, ...without(r, day) })) };
  // Сделанное сверх плана остаётся в списке.
  const done = s.today!.items.filter((i) => markOf(back, i.id, day)), items = plain(back, c, day).items;
  const { train: _, ...today } = s.today!;
  return { ...back, today: { ...today, items: [...items.map((i) => done.find((x) => x.id === i.id) ?? i), ...done.filter((x) => !items.some((i) => i.id === x.id))].sort(byTime) } };
}
/** Убрали сами: это не срыв, и на подстройку он не влияет. */
const release = (s: SpheresState, gone: Item[], day: string): SpheresState => ({ ...s, runs: s.runs.map((r) => (gone.some((g) => g.id === r.id) ? { ...r, marks: [...r.marks.filter((x) => x.day !== day), { day, r: 'off' as const }] } : r)) });

/** Нажали по ошибке: день снова такой, каким был утром. */
export function undoRescue(s: SpheresState, c: Ctx, day: string, training: Training | null): SpheresState {
  if (!s.today || s.today.left === null) return s;
  return s.today.council ? council(s, c, day, s.today.council, training) : { ...again(s, c, day), today: { ...again(s, c, day).today!, left: null } };
}
/** «День пошёл не так»: собираем остаток заново из коротких версий. 0 значит сегодня никак. Тренировка остаётся, если на неё есть хотя бы полчаса. */
export function rescue(was: SpheresState, c: Ctx, day: string, left: number, training: Training | null = null): SpheresState {
  if (!was.today) return was;
  // Выбрали другое время: считаем из полного дня, а не из остатка.
  const s = undoRescue(was, c, day, training);
  if (!s.today) return s;
  const time = training ? (training.min <= left ? training.min : TIMES.find((x) => x <= left) ?? 0) : 0;
  const m = s.today.council;
  const train = time && training!.verdict({ sleep_h: m?.sleep ?? 7, energy: m?.energy ?? 3, time }).mode !== 'postpone' ? time : 0;
  const done = s.today.items.filter((i) => markOf(s, i.id, day));
  const todo = order(s, c, s.today.items.filter((i) => !markOf(s, i.id, day)), day);
  const keep: Item[] = [];
  let spent = train;
  for (const i of todo.map((x) => ({ ...cut(c, x, 0), at: null }))) if (spent + i.min <= left) { keep.push(i); spent += i.min; }
  const gone = todo.filter((i) => !keep.some((k) => k.id === i.id));
  return { ...release(s, gone, day), today: { ...s.today, items: [...done, ...keep], left, ...(train && { train }) } };
}
/** Итог дня одной строкой. */
export function total(s: SpheresState, training: number | null): { n: number; min: number; text: string } {
  const items = s.today?.items ?? [];
  const n = items.length + (training ? 1 : 0);
  const min = items.reduce((t, i) => t + i.min, 0) + (training ?? 0);
  return { n, min, text: n ? `${n} ${plural(n, 'дело', 'дела', 'дел')}, ${duration(min)}` : 'Сегодня без дел' };
}
