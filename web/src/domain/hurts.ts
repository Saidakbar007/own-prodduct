/**
 * Больные места. Диагнозов не ставим: помним место и день, убираем то, что его нагружает, а когда проходит, возвращаем легче.
 * Что именно нагружает место, решает пакет (avoid у каждого упражнения).
 */
import { EX, engine, type Client, type Item } from '@baza/brain';
import { answersOf, enforce, isCareful, saveAnswers, seedFromHistory, syncPlan } from './brain';
import { daysBetween } from './dates';
import { dayKey } from './practices';
import type { Hurt, HurtPlace, PeakLift, State } from './types';

export const PLACES: HurtPlace[] = ['lower_back', 'knee', 'shoulder', 'elbow', 'wrist', 'hip', 'neck', 'other'];
export type HurtAnswer = 'gone' | 'better' | 'same' | 'worse';
type Patch = Partial<State>;
type St = NonNullable<Client['state']>;

const noon = (day: string) => new Date(`${day}T12:00`).getTime();
export const hurtDays = (h: Hurt, now: number) => Math.max(0, daysBetween(noon(h.since), now));
/** NHS: сустав не стал лучше за две недели домашнего ухода, значит, пора к врачу. */
export const SEE_DOCTOR_DAYS = 14;
export const needsDoctor = (h: Hurt, now: number) => h.kind === 'stop' || h.worse || hurtDays(h, now) >= SEE_DOCTOR_DAYS;
/** Были тревожные признаки: до ответа врача тренировку не начинаем. */
export const waitsDoctor = (s: State) => s.hurts.find((h) => h.kind === 'stop');

type Was = Hurt['was'][number];
const exOf = (w: Was) => (w.item as Item).ex;
/** Что ушло из программы и что встало вместо. Пакет даёт замене новый номер, поэтому сверяем по дню и движению. */
function diff(before: St, after: St): Was[] {
  return before.sessions.flatMap((q, day) => {
    const now = after.sessions[day]?.items ?? [];
    const came = now.filter((i) => !q.items.some((x) => x.ex === i.ex));
    const lost = q.items.filter((i) => !now.some((x) => x.ex === i.ex));
    const pairs = new Map<Item, Item>();
    const take = (ok: (i: Item, x: Item) => boolean) => { for (const i of lost) if (!pairs.has(i)) { const k = came.findIndex((x) => ok(i, x)); if (k >= 0) pairs.set(i, came.splice(k, 1)[0]); } };
    take((i, x) => i.slot === x.slot);
    take(() => true);
    return lost.map((item) => ({ key: item.key, day, item: structuredClone(item) as unknown, to: pairs.get(item)?.ex ?? null }));
  });
}

/** Начать беречь место: упражнения, которые его нагружают, меняем на похожие. Прежние запоминаем целиком. */
export function protect(s: State, place: HurtPlace, kind: Hurt['kind'], now: number, workout?: string): Patch {
  const today = dayKey(now);
  const old = s.hurts.find((h) => h.place === place);
  const p = s.brain?.client.profile;
  const before = s.brain?.client.state ?? null;
  const known = place !== 'other' && !!p?.limitations.includes(place);
  const h: Hurt = old
    ? { ...old, kind: old.kind === 'stop' ? 'stop' : kind, asked: today, worse: true, ...(workout && { workout }) }
    : { place, kind, since: today, asked: today, worse: false, ours: !known && place !== 'other', run: s.plan?.runId ?? null, was: [], ...(workout && { workout }) };
  const hurts = [...s.hurts.filter((x) => x.place !== place), h];
  // Движение из подготовки к рекорду нагружает это место: вернёмся к нему только через пробу.
  const peak = s.peak && { ...s.peak, lifts: s.peak.lifts.map((l): PeakLift => (EX[l.ex].avoid.some((x) => x === place) ? { ...l, mode: 'test' } : l)) };
  if (place === 'other' || known || !p || !s.brain) return { hurts, peak };
  const r = saveAnswers(s.brain, { ...answersOf(p), limitations: [...p.limitations, place] }, isCareful(p), now);
  const [error] = Object.values(r.errors);
  if (error) throw new Error(error);
  const c = r.brain.client;
  if (before && c.state) {
    seedFromHistory(c, s.workouts, now);
    enforce(c);
    h.was = [...h.was, ...diff(before, c.state).filter((x) => !h.was.some((y) => y.key === x.key))];
  }
  return { hurts, peak, brain: r.brain, plan: s.plan && c.state ? syncPlan(s.plan, c, s.workouts) : s.plan };
}

/** Насколько легче начинать: после короткой паузы как в разгрузку, после долгой те же доли, что у пакета после перерыва. */
const backAt = (days: number) => (days < 21 ? 0.9 : days < 60 ? 0.87 : 0.75);
function ease(x: Item, k: number): Item {
  const i = structuredClone(x);
  Object.assign(i, { stall: 0, pains: 0, target: i.mode === 'reps' || i.mode === 'time' ? Math.max(1, Math.round(i.target * k)) : i.lo });
  if (i.w) {
    if (i.ramp == null) i.base = i.w;
    i.w = engine.down(i, i.w * k);
    if (i.mode === 'cycle') i.ramp = 1;
  }
  if (i.tm) { i.tm = engine.down(i, i.tm * k); i.wave = 0; }
  return i;
}

/** Место прошло: снимаем ограничение и возвращаем прежние упражнения с меньшим весом. Замены, которые человек выбрал сам, не трогаем. */
export function recover(s: State, place: HurtPlace, now: number): Patch {
  const h = s.hurts.find((x) => x.place === place);
  if (!h) return {};
  let rest = s.hurts.filter((x) => x.place !== place);
  const p = s.brain?.client.profile;
  if (!h.ours || !p || !s.brain) return { hurts: rest };
  const start = s.brain.client.state;
  const r = saveAnswers(s.brain, { ...answersOf(p), limitations: p.limitations.length > 1 ? p.limitations.filter((x) => x !== place) : ['none'] }, isCareful(p), now);
  const [error] = Object.values(r.errors);
  if (error) throw new Error(error);
  const c = r.brain.client;
  // Ограничение ушло, поэтому нынешний план по-прежнему подходит: берём его, а не пересобранный пакетом.
  if (c.state && start) c.state = structuredClone(start);
  const st = c.state;
  if (st && start && h.run === s.plan?.runId) {
    const k = backAt(hurtDays(h, now));
    for (const w of h.was) {
      const item = w.item as Item;
      // Поверх этой замены могло встать упражнение из-за второго больного места: идём по цепочке до того, что стоит сейчас.
      const chain: Was[] = [];
      let ex = w.to;
      for (;;) {
        const next = ex && rest.flatMap((x) => x.was).find((y) => y.day === w.day && exOf(y) === ex && !chain.includes(y));
        if (!next) break;
        chain.push(next);
        ex = next.to;
      }
      // Замену человек уже сменил сам: его выбор не трогаем.
      const items = st.sessions[w.day]?.items;
      const spot = ex ? items?.findIndex((i) => i.ex === ex) ?? -1 : -1;
      if (!items || (ex && spot < 0)) continue;
      const free = (x: Hurt) => x.was.filter((y) => !chain.includes(y));
      if (!engine.fits(EX[item.ex], c.profile!)) {
        // Прежнее упражнение мешает ещё одному месту: вернём его, когда пройдёт и оно.
        const other = rest.find((x) => EX[item.ex].avoid.some((y) => y === x.place));
        if (other) rest = rest.map((x) => ({ ...x, was: x === other ? [...free(x), { ...w, to: ex }] : free(x) }));
        continue;
      }
      if (items.some((i) => i.ex === item.ex)) continue;
      if (spot >= 0) items[spot] = ease(item, k); else items.push(ease(item, k));
      st.banned = st.banned.filter((x) => x !== item.ex);
      rest = rest.map((x) => ({ ...x, was: free(x) }));
    }
    enforce(c);
  }
  return { hurts: rest, brain: r.brain, plan: s.plan && c.state ? syncPlan(s.plan, c, s.workouts) : s.plan };
}

/** Ответ «как сейчас» перед тренировкой или на странице места. */
export function answerHurt(s: State, place: HurtPlace, a: HurtAnswer, now: number): Patch {
  if (a === 'gone') return recover(s, place, now);
  return { hurts: s.hurts.map((h) => (h.place === place ? { ...h, asked: dayKey(now), worse: a === 'worse' || (h.worse && a === 'same') } : h)) };
}
/** Врач посмотрел и разрешил нагрузку: тренироваться можно, место бережём дальше. */
export const doctorAllowed = (s: State, place: HurtPlace, now: number): Patch => ({
  hurts: s.hurts.map((h) => (h.place === place ? { ...h, kind: 'new', worse: false, since: dayKey(now), asked: dayKey(now) } : h)),
});
/** Анкету поменяли: место в ней больше не отмечено, значит, и беречь его не нужно. */
export function syncHurts(s: State): Hurt[] {
  const list = s.brain?.client.profile?.limitations;
  return list ? s.hurts.filter((h) => h.place === 'other' || h.kind === 'stop' || list.includes(h.place)) : s.hurts;
}

/** Места, на которые человек жалуется словами. */
const WORDS: [HurtPlace, string][] = [
  ['lower_back', 'поясниц|спин'], ['knee', 'колен'], ['shoulder', 'плеч'], ['elbow', 'локо?т'], ['wrist', 'запяст|кист'], ['hip', 'тазобедр|бедр'], ['neck', 'ше[яюеий]'],
  ['other', 'голеностоп|лодыж|стоп[аыу]|голен|икр|ахилл|пах'],
];
const ACHE = /(?<![а-я])(?:за|раз)?бол(?:ит|ят|ел[аои]?|ь|ью|и)(?![а-я])|но(?:ет|ют)(?![а-я])|хруст|стрельн|стреля|кольн|потянул|тянет|щелк/;
const FINE = /(?<![а-я])не (?:бол|но|хруст|тян|стрел)|без боли|прошл[аои]|прошел/;
export function placesIn(text: string): HurtPlace[] {
  const out = new Set<HurtPlace>();
  for (const part of text.toLowerCase().replaceAll('ё', 'е').split(/[.,;!?\n]| но | а /)) {
    if (!ACHE.test(part) || FINE.test(part)) continue;
    for (const [k, re] of WORDS) if (new RegExp(`(?<![а-я])(?:${re})`).test(part)) out.add(k);
  }
  return [...out];
}

const DAY = /^\d{4}-\d\d-\d\d$/;
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const okItem = (i: unknown) => isObj(i) && typeof i.ex === 'string' && !!EX[i.ex] && typeof i.key === 'string' && [i.sets, i.target, i.lo, i.hi, i.step, i.floor].every(Number.isFinite);
export const okHurt = (h: unknown): h is Hurt => isObj(h) && PLACES.includes(h.place as HurtPlace) && ['new', 'old', 'stop'].includes(h.kind as string)
  && [h.since, h.asked].every((d) => typeof d === 'string' && DAY.test(d)) && typeof h.worse === 'boolean' && typeof h.ours === 'boolean' && (h.run === null || typeof h.run === 'string')
  && Array.isArray(h.was) && h.was.every((w) => isObj(w) && typeof w.key === 'string' && Number.isInteger(w.day) && okItem(w.item) && (w.to === null || (typeof w.to === 'string' && !!EX[w.to])));
