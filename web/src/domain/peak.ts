/**
 * Подготовка к рекорду к дате. План на все оставшиеся дни считается от оценки максимума,
 * а оценка меняется после каждого отчёта: сделал больше или легко, вес растёт; была борьба или недобор, план становится легче.
 *
 * Все числа собраны здесь, в PHASES и RULES: тренер может поправить их, не трогая остальной код.
 * Сверены с исследованиями 27.12.2026, тренер их не проверял. Опора:
 * - подводка: Travis 2020 (PMC7552788) и опрос 364 лифтёров, Travis 2021 (dc.etsu.edu/etsu-works-2/366): последние тяжёлые
 *   присед и становая за 7–10 дней с 90–92,5%, жим позже; в последние дни 70–80%; объём меньше на 40–60%;
 * - попытки: первая около 91% третьей, дальше примерно +5% и +3–4% (dc.etsu.edu/etsu-works/9651);
 * - доля максимума и повторы: 5 повторов это около 86%, 10 около 70–76% (unm.edu/~rrobergs/478RMStrengthPrediction.pdf, Nuzzo 2023), точнее всего расчёт по 5 и меньше;
 * - повторное измерение максимума гуляет в среднем на 4,2% (Grgic 2020, PMC7367986): отсюда «хороший день» и осторожный сдвиг оценки;
 * - перерыв: сила держится до 4 недель, потом уходит быстрее (strongerbyscience.com/detraining).
 * Данные в основном о соревнующихся лифтёрах. Для любителей их мало, поэтому там, где был выбор, стоит число легче.
 */
import { client as api, engine, EX, goals, PROGRAM, weighted, type Exercise, type Item, type Profile as BrainProfile } from '@baza/brain';
import { BAZA_SIDE, brainOf, cardOf } from '../content/baza';
import { ONE_SIDE } from '../content/exerciseMeta';
import { isCareful, isTeen, mayStart, type Answers, type Feel } from './brain';
import { addDays, daysBetween, weekday } from './dates';
import { dayKey } from './practices';
import type { Active, ItemLog, Peak, PeakLift, SetLog, State, Workout } from './types';

type Patch = Partial<State>;
type Phase = 'base' | 'build' | 'heavy' | 'top' | 'check' | 'light' | 'record';

export const PEAK_SOURCES = [
  ['https://pmc.ncbi.nlm.nih.gov/articles/PMC7552788/', 'Источник: обзор подводки в пауэрлифтинге, 2020'],
  ['https://dc.etsu.edu/etsu-works-2/366', 'Источник: как подводят себя 364 лифтёра, 2021'],
  ['https://dc.etsu.edu/etsu-works/9651', 'Источник: как выбирают веса попыток'],
  ['https://pmc.ncbi.nlm.nih.gov/articles/PMC7367986/', 'Источник: насколько точно измеряют максимум, 2020'],
] as const;
/** from: за сколько дней до рекорда и раньше. part: доля оценки максимума. extra: сколько подсобных упражнений. */
const PHASES: { id: Phase; name: string; from: number; sets: number; reps: number; part: number; rir: number; extra: number }[] = [
  { id: 'base', name: 'Втягиваемся', from: 22, sets: 4, reps: 6, part: 0.725, rir: 4, extra: 4 },
  { id: 'build', name: 'Набираем силу', from: 15, sets: 5, reps: 5, part: 0.775, rir: 3, extra: 4 },
  { id: 'heavy', name: 'Тяжёлые тройки', from: 10, sets: 5, reps: 3, part: 0.85, rir: 2, extra: 4 },
  { id: 'top', name: 'Тяжёлые двойки', from: 7, sets: 3, reps: 2, part: 0.9, rir: 1, extra: 3 },
];
export const RULES = {
  days: [10, 42] as const,
  /** Лёгкий день для движения, которое сегодня не главное. */
  second: { sets: 3, minus: 0.12, rir: 4 },
  /** За 4–6 дней тяжёлого уже нет: жим восстанавливается быстрее, ему один подход на раз, приседу и становой только техника. */
  check: { from: 4, to: 6, upper: { sets: 1, reps: 1, part: 0.9, rir: 2 }, squat: { sets: 2, reps: 2, part: 0.775, rir: 4 }, pull: { sets: 1, reps: 2, part: 0.7, rir: 4 } },
  light: { from: 2, sets: 2, reps: 2, part: 0.7 },
  tries: [0.925, 0.975, 1.02],
  goodDay: 1.025,
  /** Насколько отчёт может сдвинуть оценку за раз и какую часть разницы берём. */
  up: 1.05, take: 0.6, hard: 0.975, miss: 0.95,
  test: { sets: 3, reps: 5, part: 0.5 }, back: 0.9,
  /** Плохой сон или мало сил: столько же снимает пакет в облегчённый день. */
  easy: 0.95,
  restAfter: 7,
  /** Подход длиннее пяти повторов оценивает максимум грубее: берём чуть меньше. */
  long: { reps: 5, part: 0.97 },
};
const REST = { main: 210, extra: 105 };

export interface PeakSet { ex: string; kg: number; sets: number; reps: number; rir: number; tries?: number[]; note?: string; main: boolean; light?: boolean; off?: string; time?: boolean; hi?: number }
export interface PeakDay { date: string; left: number; phase: Phase; name: string; items: PeakSet[] }

/** Проверка максимума: по ней пакет решает, можно ли человеку тяжёлые одиночные подходы. */
const ONE = { w: 100, r: 1, since: '', done: null };
const noon = (d: string) => new Date(`${d}T12:00`).getTime();
const isPull = (ex: string) => EX[ex].slot === 'hinge';
export const dateOf = noon;
export const daysLeft = (p: Peak, now: number) => daysBetween(now, noon(p.date));

/** Почему подготовку открыть нельзя. Пусто: можно. */
export function peakClosed(p: BrainProfile | null | undefined): string {
  if (!p) return 'Сначала ответь на вопросы о себе.';
  if (isTeen(p)) return 'До 18 лет проверки максимума закрыты: сейчас важнее чистая техника.';
  if (isCareful(p)) return 'План у тебя щадящий, по согласованию с врачом. Проверку максимума в нём не делаем.';
  if (engine.expOf(p) === 'novice') return 'Сначала нужно хотя бы полгода регулярных тренировок: новичку рекорды даёт и обычная программа.';
  return '';
}
const LIFTS = ['squat', 'bench', 'deadlift', 'press'];
export const peakLifts = (p: BrainProfile) => LIFTS.map((ex) => ({ ex, closed: goals.blocked(ex, p, ONE) }));

const stepOf = (p: BrainProfile) => p.bar_jump || 2.5;
/** Штанга не легче пустого грифа. */
const round = (kg: number, step: number) => Math.max(20, Math.round(kg / step) * step);

/** Оценка максимума из прошлых записей: последние шесть недель, лучший подход до десяти повторов. */
export function guessMax(s: State, ex: string, now: number): { kg: number; reps: number } | null {
  const id = cardOf(ex);
  const sets = s.workouts.filter((w) => daysBetween(w.endedAt, now) <= 42).flatMap((w) => w.items.filter((i) => i.card === id).flatMap((i) => i.sets.filter((x) => x.done && x.kg > 0 && x.reps <= 10)));
  const best = sets.sort((x, y) => engine.e1rm(y.kg, y.reps + (y.rir ?? 0)) - engine.e1rm(x.kg, x.reps + (x.rir ?? 0)))[0];
  if (best) return { kg: best.kg, reps: best.reps };
  const k = s.brain?.client.profile?.known[ex];
  return k ? { kg: k.w, reps: k.r } : null;
}

export function dateProblem(date: string, now: number): string {
  const n = date ? daysBetween(now, noon(date)) : 0;
  const [lo, hi] = RULES.days;
  return !date ? 'Выбери день.' : n < lo ? `До рекорда нужно хотя бы ${lo} дней: быстрее подвести тело не получится.` : n > hi ? `Начинай за ${hi} дней или позже. До этого силу растит обычная программа.` : '';
}

/** Три попытки: первая точно, вторая рекорд, третья на удачу или ровно цель, если до неё рукой подать. */
export function tries(l: PeakLift, step: number): number[] {
  const e1 = l.e1 * (l.mode === 'back' ? RULES.miss : 1);
  const [a, b, c] = RULES.tries.map((k) => round(e1 * k, step));
  const second = Math.max(a + step, b);
  const goal = l.goal && l.goal > second && l.goal <= e1 * RULES.goodDay ? l.goal : null;
  return [a, second, goal ?? Math.max(second + step, c)];
}
export interface Outlook { real: number; good: number; goal: string }
/** Честная оценка: что реально, что в хороший день и как далеко цель. */
export function outlook(l: PeakLift, step: number): Outlook {
  const down = (x: number) => Math.floor(x / step + 1e-6) * step;
  const real = down(l.e1), good = Math.max(real, down(l.e1 * RULES.goodDay));
  const g = l.goal;
  return { real, good, goal: !g ? '' : g <= real ? 'Цель по силам уже сейчас.' : g <= good ? 'Цель возможна в хороший день.' : g <= l.e1 * RULES.up ? 'До цели чуть дальше, чем обычно прибавляют к этой дате. Решат последние тяжёлые тренировки.' : 'К этой дате цель пока слишком далеко. Возьмём ближайший рекорд, а к ней вернёмся следующим циклом.' };
}

/** Подсобка из обычной программы: без штанги на спине и с пола и без движений, которые и так главные. */
function helpers(s: State, k: number, n: number, few: boolean, main: string[]): PeakSet[] {
  const st = s.brain!.client.state!, p = s.brain!.client.profile!;
  const slots = new Set(main.map((ex) => EX[ex].slot));
  const list = st.sessions[k % st.sessions.length].items;
  return list.filter((i) => !main.includes(i.ex) && !slots.has(i.slot) && !EX[i.ex].axial && engine.fits(EX[i.ex], p)).slice(0, few ? Math.ceil(n / 2) : n)
    .map((i) => ({ ex: i.ex, kg: i.w ?? 0, sets: Math.min(few ? 2 : 3, i.sets), reps: i.lo, hi: i.hi, rir: Math.max(2, i.rir), main: false, time: i.mode === 'time' }));
}

/** Все оставшиеся дни. today: первый день, который можно занять. */
export function schedule(s: State, peak: Peak, today: string): PeakDay[] {
  // Дни, которые человек уже сделал раньше срока.
  const gone = new Set(s.workouts.filter((w) => w.peak === peak.id).map((w) => w.peakDay));
  const ahead = (d?: { date: string }): boolean => !!d && d.date >= today && !gone.has(d.date);
  const p = s.brain!.client.profile!;
  const step = stepOf(p);
  const days: { date: string; left: number }[] = [];
  for (let left = RULES.days[1] + 7; left >= 2; left--) {
    const t = addDays(noon(peak.date), -left);
    if (peak.days.includes(weekday(t))) days.push({ date: dayKey(t), left });
  }
  // Между тяжёлыми днями нужен хотя бы один день отдыха. Лишние дни убираем, считая от рекорда.
  for (let k = days.length - 2; k >= 0; k--) if (days[k].left - days[k + 1].left < 2) days.splice(k, 1);
  const check = days.findLast((d) => d.left >= RULES.check.from && d.left <= RULES.check.to);
  // Между настройкой и рекордом только один лёгкий день. Накануне отдых.
  const light = days.findLast((d) => d.left >= RULES.light.from && d.left < RULES.check.from);
  const work = days.filter((d) => d !== check && d !== light && d.left > (check?.left ?? RULES.check.from));
  const pulls = peak.lifts.some((l) => isPull(l.ex));
  const closed = (l: PeakLift) => goals.blocked(l.ex, p, ONE);
  let first = true;
  const make = (d: { date: string; left: number }, phase: Phase, k = 0): PeakDay => {
    const items: PeakSet[] = [];
    // Усталость прошлой тренировки касается только ближайшей: дальше снова полный план.
    const tired = peak.tired && first;
    for (const l of peak.lifts) {
      const off = closed(l);
      if (off) { items.push({ ex: l.ex, kg: 0, sets: 0, reps: 0, rir: 0, main: true, off }); continue; }
      const kg = (part: number) => round(l.e1 * part * (l.mode === 'back' && first ? RULES.back : 1), step);
      if (phase === 'record') {
        if (l.mode === 'test') items.push({ ex: l.ex, kg: 0, sets: 0, reps: 0, rir: 0, main: true, off: 'после боли не было чистой пробы' });
        else { const t = tries(l, step); items.push({ ex: l.ex, kg: t[0], sets: 3, reps: 1, rir: 1, tries: t, main: true }); }
        continue;
      }
      if (l.mode === 'test') {
        if (first && phase !== 'light') items.push({ ex: l.ex, kg: round(l.e1 * RULES.test.part, step), sets: RULES.test.sets, reps: RULES.test.reps, rir: 4, main: true, light: true, note: 'Проба после боли. Потянет в больном месте: сразу закончи.' });
        else items.push({ ex: l.ex, kg: 0, sets: 0, reps: 0, rir: 0, main: true, off: 'сначала проба без боли' });
        continue;
      }
      if (phase === 'check') {
        const { upper, squat, pull } = RULES.check;
        const { part, ...x } = isPull(l.ex) ? pull : EX[l.ex].slot === 'squat' ? squat : upper;
        items.push({ ex: l.ex, kg: kg(part), ...x, main: true, ...(x.rir >= 4 && { light: true, note: isPull(l.ex) ? 'Только техника: спина устаёт дольше всего.' : 'Только техника: ноги к рекорду должны отдохнуть.' }) });
        continue;
      }
      if (phase === 'light') {
        if (!isPull(l.ex)) items.push({ ex: l.ex, kg: kg(RULES.light.part), sets: RULES.light.sets, reps: RULES.light.reps, rir: 4, main: true, light: true, note: 'Быстро и легко.' });
        continue;
      }
      const f = PHASES.find((x) => x.id === phase)!;
      const main = pulls ? isPull(l.ex) === (k % 2 === 0) : k % 2 === 0;
      const less = (tired ? 1 : 0) + (l.mode === 'back' && first ? 1 : 0);
      if (main) items.push({ ex: l.ex, kg: kg(f.part), sets: Math.max(2, f.sets - (isPull(l.ex) ? 1 : 0) - less), reps: f.reps, rir: f.rir, main: true });
      else if (!isPull(l.ex)) items.push({ ex: l.ex, kg: kg(f.part - RULES.second.minus), sets: Math.max(2, RULES.second.sets - less), reps: f.reps, rir: RULES.second.rir, main: true, light: true });
    }
    // Тяжёлое первым, пока есть силы.
    items.sort((a, b) => Number(!!a.light) - Number(!!b.light));
    const f = PHASES.find((x) => x.id === phase);
    if (f) items.push(...helpers(s, k, f.extra, tired, peak.lifts.map((l) => l.ex)));
    first = false;
    return { ...d, phase, name: f?.name ?? { check: 'Настройка перед рекордом', light: 'Лёгкая перед рекордом', record: 'День рекорда' }[phase as 'check'], items };
  };
  const out: PeakDay[] = [];
  work.forEach((d, i) => { if (ahead(d)) out.push(make(d, PHASES.find((f) => d.left >= f.from)?.id ?? 'top', work.length - 1 - i)); });
  if (check && ahead(check)) out.push(make(check, 'check'));
  if (light && ahead(light)) out.push(make(light, 'light'));
  if (peak.date >= today) out.push(make({ date: peak.date, left: 0 }, 'record'));
  // День, где главные движения закрыты и подсобки нет, пустой: это отдых.
  return out.filter((d) => d.phase === 'record' || d.items.some((i) => !i.off));
}
/** План с сегодняшнего дня, а если сегодня уже тренировался, то с завтрашнего. */
export function planAhead(s: State, now: number, peak = s.peak!): PeakDay[] {
  const done = s.workouts.some((w) => w.peak === peak.id && dayKey(w.startedAt) === dayKey(now));
  return schedule(s, peak, dayKey(done ? addDays(now, 1) : now));
}

export function startPrep(s: State, date: string, lifts: { ex: string; kg: number; reps: number; ago: number; goal: number | null }[], now: number): Patch {
  const p = s.brain?.client.profile;
  const no = peakClosed(p) || dateProblem(date, now) || (!s.plan || !s.brain?.client.state ? 'Сначала выбери программу: из неё возьмём дни и подсобные упражнения.' : '') || (lifts.length ? '' : 'Выбери хотя бы одно движение.');
  if (no) throw new Error(no);
  mayStart(s);
  return { peak: {
    id: `peak${now}`, start: dayKey(now), date, days: [...s.plan!.days], tired: false, last: null,
    lifts: lifts.map((l) => ({ ex: l.ex, goal: l.goal, mode: 'ok', e1: Math.round(engine.e1rm(l.kg, l.reps) * l.ago * (l.reps > RULES.long.reps ? RULES.long.part : 1) * 10) / 10 })),
  } };
}

/** Разминка к главному подходу: доли как у пакета. */
function warm(kg: number, step: number): { kg: number; reps: number }[] {
  const out = [{ kg: 20, reps: 8 }];
  for (const [k, r] of [[0.5, 5], [0.7, 3], [0.85, 1]]) { const w = Math.floor((kg * k) / step) * step; if (w > out.at(-1)!.kg && w < kg) out.push({ kg: w, reps: r }); }
  return kg > 30 ? out : [];
}

function toLog(x: PeakSet, p: BrainProfile, easy: boolean): ItemLog {
  const e = EX[x.ex], id = cardOf(x.ex);
  const loaded = weighted(e);
  const { step } = engine.makeItem('x', { slot: e.slot, sets: 1, lo: x.reps, hi: x.hi ?? x.reps, main: false, opt: false }, e, PROGRAM.mod_full3, p);
  const sets = Math.max(1, x.sets - (easy && !x.tries && x.sets > 1 ? 1 : 0));
  const kg = (v: number) => (easy && v ? (e.load === 'barbell' ? round(v * RULES.easy, step) : v) : v);
  const list = x.tries?.map(kg) ?? Array.from({ length: sets }, () => kg(x.kg));
  return {
    slot: id, card: id, loaded, step,
    skipped: false, warm: x.main ? warm(list[0], step) : [], why: [x.tries ? 'три попытки' : x.note ?? '', easy ? 'облегчено' : ''].filter(Boolean),
    ...(x.kg && { plan: Math.max(...list) }), ...(loaded && !x.kg && { calibrate: true }),
    rx: { sets: list.length, lo: x.reps, hi: x.hi ?? x.reps, unit: x.time ? 'sec' : 'reps', per: ONE_SIDE[id] ?? BAZA_SIDE[x.ex] ?? '', reserve: [x.rir, x.rir], rest: x.main ? REST.main : REST.extra },
    sets: list.map((v): SetLog => ({ kg: loaded ? v : 0, reps: x.reps, done: false, rir: null })),
  };
}

/** Ближайший день можно сделать на день или два раньше. Сам рекорд не двигаем: к нему ведёт весь план. */
export const canPull = (d: PeakDay | undefined, now: number) => !!d && d.phase !== 'record' && daysBetween(now, noon(d.date)) <= 2;
export function startPeak(s: State, pre: Answers | null, now: number): Patch {
  mayStart(s);
  const day = planAhead(s, now)[0];
  if (!day) throw new Error('В подготовке не осталось тренировок.');
  const early = day.date !== dayKey(now);
  if (early && !canPull(day, now)) throw new Error('Сегодня день отдыха: до следующей тренировки ещё рано.');
  const p = s.brain!.client.profile!;
  const easy = !!pre && api.check(s.brain!.client, pre).ready.mode !== 'full';
  const active: Active = { index: 0, rest: null, workout: {
    id: `w${now}`, runId: s.peak!.id, programId: s.plan!.programId, day: 0, week: 1, kind: 'full', peak: s.peak!.id, ...(early && { peakDay: day.date }), ...((easy || day.phase === 'light') && { easy: true }),
    startedAt: now, endedAt: 0, name: `Подготовка: ${day.name.toLowerCase()}`, items: day.items.filter((x) => !x.off).map((x) => toLog(x, p, easy)),
  } };
  if (!active.workout.items.length) throw new Error('Сегодня все движения закрыты из-за боли. Отдохни.');
  return { active };
}

export function peakSwaps(s: State, i: ItemLog): string[] {
  const e = brainOf(i.card);
  if (!e) return [];
  const here = new Set(s.active!.workout.items.map((x) => x.card));
  const p = s.brain!.client.profile!;
  const st = s.brain!.client.state!;
  return Object.values(EX).filter((x: Exercise) => x.slot === e.slot && !st.banned.includes(x.id) && engine.fits(x, p)).map((x) => cardOf(x.id)).filter((id) => !here.has(id));
}
export function peakSwap(s: State, i: ItemLog, to: string): ItemLog {
  const e = brainOf(to)!;
  return { ...toLog({ ex: e.id, kg: 0, sets: i.rx.sets, reps: e.lo, hi: e.hi, rir: 2, main: false, time: e.unit !== 'rep' }, s.brain!.client.profile!, false), slot: i.slot };
}

/** Что показал отчёт по одному движению: новая оценка максимума и слова о ней. */
export function readLift(l: PeakLift, i: ItemLog | undefined, w: Pick<Workout, 'easy'>, feel?: Feel): { lift: PeakLift; note: string; hard: boolean } {
  const done = i?.sets.filter((x) => x.done && x.kg > 0) ?? [];
  if (i && (i.pain ?? 0) >= 4) return { lift: { ...l, mode: 'test' }, hard: false, note: 'Была боль. Тяжёлое отменяем: сначала проба с половиной веса. Пройдёт чисто, вернёмся на 10% легче.' };
  if (!i || !done.length) return { lift: l, hard: false, note: 'Сегодня не делал. План по нему остаётся прежним.' };
  const n = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');
  if (l.mode === 'test') return { lift: { ...l, mode: 'back' }, hard: false, note: 'Проба прошла без боли. В следующий раз вес на 10% меньше плана и на подход меньше.' };
  const mode = 'ok' as const;
  const [planned] = i.rx.reserve;
  const plan = i.plan ?? 0;
  const light = planned >= 4;
  const last = done.at(-1)!.rir;
  // Нет ответа о запасе: верим плану. Если взял больше, считаем, что запаса почти не осталось.
  const est = Math.max(...done.map((x, k) => engine.e1rm(x.kg, x.reps + (x.rir ?? (k === done.length - 1 && last !== null ? last : x.kg > plan ? Math.min(1, planned) : planned)))));
  const missed = !i.rx.per && done.some((x) => x.kg <= plan && x.reps < i.rx.lo);
  const hard = last === 0 || !!i.sloppy || feel === 'hard';
  const over = plan > 0 && Math.max(...done.map((x) => x.kg)) > plan * 1.01;
  let e1 = l.e1;
  if (est > e1 * 1.005) e1 = Math.min(e1 * RULES.up, e1 + (est - e1) * RULES.take);
  else if (w.easy) e1 = l.e1;
  else if (missed && !light) e1 = Math.max(e1 * RULES.miss, Math.min(e1 * RULES.hard, est));
  else if (hard) e1 *= RULES.hard;
  e1 = Math.round(e1 * 10) / 10;
  const more = over ? 'Взял больше плана. ' : '';
  const to = `Максимум сейчас около ${n(e1)} кг`;
  const note = e1 > l.e1 ? `${more}${to}, было ${n(l.e1)}. Следующие веса подняли.${hard ? ' Но подходы шли с борьбой, поэтому ближайшая тренировка короче.' : ''}`
    : e1 < l.e1 ? `${more}${missed ? 'Не хватило повторов.' : 'Подходы шли с борьбой.'} ${to}, было ${n(l.e1)}. Следующие веса снизили: до рекорда важнее свежесть.`
      : `${more}${light ? 'Лёгкий день сделан, цели прежние.' : 'Всё по плану. Веса и цели прежние.'}`;
  return { lift: { ...l, mode, e1 }, note, hard: hard || missed };
}

export function finishPeak(s: State, w: Workout, feel?: Feel): Patch {
  const peak = s.peak!;
  const record = dayKey(w.startedAt) === peak.date;
  const workouts = [...s.workouts, w];
  const find = (ex: string) => w.items.find((i) => i.card === cardOf(ex));
  if (record) return { ...endPrep({ ...s, workouts }, w.endedAt, true), workouts, active: null };
  const read = peak.lifts.map((l) => ({ l, ...readLift(l, find(l.ex), w, feel) }));
  const there = read.filter((x) => find(x.l.ex));
  const hard = there.filter((x) => x.hard).length;
  const tired = feel === 'hard' || hard > 1 || (hard > 0 && hard === there.length);
  const over = peak.lifts.filter((l) => { const i = find(l.ex); return i?.plan && i.sets.some((x) => x.done && x.kg > i.plan! * 1.01); }).length;
  const notes = there.map((x) => ({ t: EX[x.l.ex].name, d: x.note }));
  if (tired) notes.push({ t: 'Накопилась усталость', d: 'В следующей тренировке на подход меньше и половина подсобных упражнений. Сон и еда сейчас важнее лишнего веса.' });
  if (over) notes.push({ t: 'Дальше держись плана', d: `До рекорда ${Math.max(0, daysBetween(w.endedAt, noon(peak.date)))} дн. Лишние килограммы на тренировке к рекорду не прибавят, а усталость останется.` });
  return { workouts, active: null, peak: { ...peak, lifts: read.map((x) => x.lift), tired, last: { workout: w.id, lifts: peak.lifts, tired: peak.tired, notes } } };
}

/** Подготовка закончилась: обычная программа продолжается с новыми весами. После рекорда неделя отдыха. */
export function endPrep(s: State, now: number, record: boolean): Patch {
  const peak = s.peak!;
  const b = structuredClone(s.brain!);
  const st = b.client.state, p = b.client.profile;
  if (st && p) {
    for (const l of peak.lifts) {
      const best = s.workouts.filter((w) => w.peak === peak.id).flatMap((w) => w.items.filter((i) => i.card === cardOf(l.ex)).flatMap((i) => i.sets.filter((x) => x.done && x.kg > 0)))
        .sort((x, y) => engine.e1rm(y.kg, y.reps) - engine.e1rm(x.kg, x.reps))[0];
      if (!best) continue;
      p.known = { ...p.known, [l.ex]: { w: best.kg, r: best.reps } };
      if (l.mode === 'ok') for (const i of st.sessions.flatMap((x) => x.items)) if (i.ex === l.ex) engine.seed(i as Item, record ? engine.e1rm(best.kg, best.reps) : l.e1);
    }
    const last = s.workouts.findLast((w) => w.peak === peak.id);
    // Всё это время человек тренировался: перерывом подготовку не считаем.
    if (last) Object.assign(st, { last: dayKey(last.startedAt), bad: 0 });
    if (record) st.not_before = dayKey(addDays(now, RULES.restAfter));
    b.undo = [];
  }
  return { brain: b, peak: null };
}

/** Итог дня рекорда: лучшая удачная попытка и прежний лучший подход. */
export function recordsOf(s: State, w: Workout): { card: string; kg: number; was: number | null }[] {
  const before = s.workouts.filter((x) => x.endedAt < w.endedAt).flatMap((x) => x.items);
  return w.items.flatMap((i) => {
    const kg = Math.max(0, ...i.sets.filter((x) => x.done).map((x) => x.kg));
    const was = Math.max(0, ...before.filter((x) => x.card === i.card).flatMap((x) => x.sets.filter((q) => q.done).map((q) => q.kg)));
    return kg ? [{ card: i.card, kg, was: was || null }] : [];
  });
}

/** Что изменилось в плане после отчёта: день, движение, было и стало. */
export function planDiff(s: State, now: number): { day: PeakDay; was: PeakDay | undefined }[] {
  const peak = s.peak!, last = peak.last;
  const next = planAhead(s, now);
  const old = last ? planAhead(s, now, { ...peak, lifts: last.lifts, tired: last.tired }) : [];
  return next.map((day) => ({ day, was: last ? old.find((x) => x.date === day.date) : undefined }));
}

const DAY = /^\d{4}-\d\d-\d\d$/;
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const okLifts = (x: unknown) => Array.isArray(x) && x.length > 0 && x.every((l) => isObj(l) && LIFTS.includes(l.ex as string) && Number.isFinite(l.e1) && (l.goal === null || Number.isFinite(l.goal)) && ['ok', 'test', 'back'].includes(l.mode as string));
export function okPeak(x: unknown): x is Peak {
  return isObj(x) && typeof x.id === 'string' && [x.start, x.date].every((d) => typeof d === 'string' && DAY.test(d)) && Array.isArray(x.days) && x.days.length > 0 && x.days.every(Number.isInteger)
    && okLifts(x.lifts) && typeof x.tired === 'boolean' && (x.last === null || (isObj(x.last) && typeof x.last.workout === 'string' && okLifts(x.last.lifts) && Array.isArray(x.last.notes) && x.last.notes.every((n) => isObj(n) && typeof n.t === 'string' && typeof n.d === 'string')));
}
