/**
 * Тренировки по новой базе: анкета, выбор программы, проверка перед тренировкой, рост нагрузки.
 * Считает пакет «База», здесь только правила NewLife поверх него и перевод в наш формат записей.
 */
import {
  BrainError, client as api, engine, EX, LABELS, PROGRAM, questions, setRules, training, weighted,
  type Client, type Home, type Program, type Item, type Logs, type Plan as DayPlan, type Profile as BrainProfile, type Ready, type Workout as BrainWorkout,
} from '@baza/brain';
import { brainOf, cardOf, teenExercise } from '../content/baza';
import { GYM_KIT, isMachine, MACHINES, TWISTS } from '../content/machines';
import { hasKg, META } from '../content/exerciseMeta';
import { DANGER_NOTE, DANGER_TEXT, isDanger } from '../content/danger';
import { card } from '../content/kb';
import { pinOwn } from './goals';
import { canTrain } from './levels';
import { dayKey } from './practices';
import { isBaza, OWN, registerOwn } from './programs';
import type { Active, Brain, ItemLog, OwnProgram, Plan, State, Workout } from './types';

export type Answers = Record<string, unknown>;
type Patch = Partial<State>;

const TEEN = { sets: 2, lo: 10, hi: 15, rir: 3 };
export const isTeen = (p: Pick<BrainProfile, 'age'>) => p.age < 18;

export const teenProgram = (x: Program) => x.id !== OWN && x.kind === 'modern' && x.mode === 'double' && x.sex === 'any' && !x.lifts.length && (x.exp.novice ?? 0) >= 2;

/** Тренажёры, которых нет в пакете: только для зала, а при щадящем режиме без скручиваний под нагрузкой. */
const machineFits = (id: string, p: BrainProfile) => !isMachine(id) || ((p.place === 'gym' || p.place === 'mixed') && !(TWISTS.has(id) && isCareful(p)));

setRules({
  program: (prog, p) => (!isTeen(p) || teenProgram(prog) ? '' : 'до 18 лет открыты только начальные программы'),
  exercise: (e, p) => machineFits(e.id, p) && (!isTeen(p) || (teenExercise(e) && (card(cardOf(e.id))?.min_age ?? 0) < 18)),
});

// ---------------- анкета

/**
 * Какая именно болезнь, не сохраняем. Остаётся итог: план щадящий, врач разрешил.
 * Поэтому берём запреты сразу для всех состояний: осторожнее, чем нужно, но не наоборот.
 */
const CAREFUL = ['heart', 'chest_pain', 'pressure', 'surgery', 'diabetes'] as const;
export const isCareful = (p: BrainProfile) => p.health_flags.length > 0;

/** Подростка не спрашиваем о поле, весе тела и росте. Пакету нужны ответы: берём средние, на план они не влияют и нигде не видны. */
const TEEN_ANSWERS = {
  sex: 'm', height_cm: 165, weight_kg: 55, experience: 'novice', layoff: 'none', style: 'any', priorities: ['none'], known: {}, targets: {},
};

export const emptyBrain = (now: number): Brain => ({ client: api.newClient(), own: null, aged: dayKey(now) });

const list = (x: readonly unknown[]) => (x.length ? [...x] : ['none']);
/** Сохранённая анкета снова в виде ответов: для повторного прохождения и правок. */
export function answersOf(p: BrainProfile): Answers {
  const { live: _live, ...rest } = p;
  return { ...rest, health_flags: list(p.health_flags), limitations: list(p.limitations), equipment: list(p.equipment), priorities: list(p.priorities) };
}

export interface Saved { brain: Brain; changes: string[]; errors: Record<string, string> }

/** careful: болезнь отмечена, врач нагрузку разрешил. */
export function saveAnswers(b: Brain, raw: Answers, careful: boolean, now: number): Saved {
  const today = dayKey(now);
  const teen = typeof raw.age === 'number' && raw.age < 18;
  const a = questions.toProfile({ ...raw, ...(teen && TEEN_ANSWERS), health_flags: careful ? [...CAREFUL] : ['none'], doctor_ok: true });
  const old = b.client.profile;
  const own = b.client.state?.program === OWN;
  try {
    const r = api.saveProfile(own ? { ...b.client, state: null } : b.client, a, today);
    let changes = r.changes;
    if (own) [r.client.state, changes] = refitOwn(b.client.state!, r.client.profile!);
    // Стало меньше 18: прежняя взрослая программа не подходит, даже если её облегчить.
    if (teen && r.client.state && (own || !teenProgram(PROGRAM[r.client.state.program]))) { r.client.state = null; changes = []; }
    enforce(r.client);
    return { brain: { ...b, client: r.client, aged: old?.age === r.client.profile!.age ? b.aged : today }, changes, errors: {} };
  } catch (e) {
    if (e instanceof BrainError) return { brain: b, changes: [], errors: Object.keys(e.fields ?? {}).length ? e.fields! : { _: e.message } };
    throw e;
  }
}

/** Свою программу не пересобираем: убираем только то, что теперь нельзя, и раскладываем по дням. */
function refitOwn(old: NonNullable<Client['state']>, p: BrainProfile): [Client['state'], string[]] {
  const gone = old.sessions.flatMap((s) => s.items.filter((i) => !engine.fits(EX[i.ex], p)).map((i) => EX[i.ex].name));
  const sessions = old.sessions.map((s) => ({ ...s, items: s.items.filter((i) => engine.fits(EX[i.ex], p)) }));
  if (sessions.some((s) => !s.items.length)) return [null, []];
  const n = Math.min(old.sessions.length, p.days.length);
  return [{ ...old, sessions, n, days: engine.spreadDays(p.days, n) }, gone.length ? [`Убрал: ${[...new Set(gone)].join(', ')}.`] : []];
}

/** До 18 лет: не больше двух подходов, 10–15 повторов, запас от трёх. Пакет этого не знает, поэтому поправляем после каждого его шага. */
function enforce(c: Client): void {
  if (!c.profile || !c.state || !isTeen(c.profile)) return;
  for (const i of c.state.sessions.flatMap((s) => s.items)) limit(i);
}
function limit(i: Item): void {
  i.sets = Math.min(TEEN.sets, i.sets);
  i.rir = Math.max(TEEN.rir, i.rir);
  if (i.mode === 'time') return;
  i.lo = TEEN.lo;
  i.hi = TEEN.hi;
  i.target = Math.min(TEEN.hi, Math.max(TEEN.lo, i.target));
}
const teenView = <T extends { sessions: { items: object[] }[] }>(v: T, p: BrainProfile): T => {
  if (isTeen(p)) for (const s of v.sessions) for (const i of s.items) limit(i as Item);
  return v;
};

// ---------------- выбор программы

export function options(b: Brain) {
  const r = api.options(b.client);
  r.options.forEach((o) => teenView(o, b.client.profile!));
  return r;
}
export const catalog = (b: Brain | null) => api.catalog(b?.client ?? api.newClient());
export const catalogProgram = (b: Brain, id: string) => teenView(api.catalogProgram(b.client, id), b.client.profile!);
/** Почему план такой. Болезни не называем: мы их не храним. */
export function explain(notes: { t: string; d: string; src: string }[]) {
  const ill = new Set(Object.values(LABELS.health).map((x) => x.toLowerCase()));
  return notes.filter((n) => !ill.has(n.t.toLowerCase()));
}

const DAY = 86_400_000;
/** Веса из прошлых тренировок, в том числе по старым программам: подбирать заново не нужно. */
function seedFromHistory(c: Client, workouts: Workout[], now: number): void {
  if (!c.state || !c.profile || isTeen(c.profile)) return;
  for (const it of c.state.sessions.flatMap((s) => s.items)) {
    if (it.w || it.tm || !weighted(EX[it.ex])) continue;
    const id = cardOf(it.ex);
    if (!hasKg(META[id].load) || META[id].load === 'assist' || META[id].load === 'added') continue;
    const last = workouts.findLast((w) => w.items.some((i) => i.card === id && i.sets.some((s) => s.done && s.kg > 0)));
    const sets = last?.items.find((i) => i.card === id && i.rx.unit === 'reps')?.sets.filter((s) => s.done && s.kg > 0);
    if (!last || !sets?.length) continue;
    const max = Math.max(...sets.map((s) => engine.e1rm(s.kg, s.reps + (s.rir ?? 0))));
    const days = (now - last.endedAt) / DAY;
    engine.seed(it, max * (days > 60 ? 0.75 : days > 21 ? 0.87 : 1));
  }
}

const mayTrain = (s: State) => { if (!canTrain(s.profile)) throw new Error(s.profile?.age === 'u14' ? 'Эти программы с 14 лет.' : 'Сначала нужно разрешение врача.'); };
/** Программу, которую открыли в обход возраста или врача, снимаем. Записи и веса остаются. */
export const lockProgram = (s: State): State => (canTrain(s.profile) || !s.plan || !isBaza(s.plan.programId) ? s
  : { ...s, plan: null, active: null, brain: s.brain && { ...s.brain, client: { ...s.brain.client, state: null } } });

const planFor = (c: Client, time: string, now: number): Plan => ({
  runId: `r${now}`, programId: c.state!.program, days: [...c.state!.days].sort(), time, weekBase: 0, halfFirstWeek: false, variants: {}, lagging: null,
});

/** Начать программу из базы. Прежние веса и рекорды переходят вместе с человеком. */
export function startProgram(s: State, b: Brain, id: string, time: string, now: number): Patch {
  mayTrain(s);
  // Старую программу могли выбрать до смены анкеты: переносим веса, но не саму программу.
  const c = api.startProgram(b.client, id, dayKey(now));
  seedFromHistory(c, s.workouts, now);
  enforce(c);
  return { brain: { ...b, client: c }, plan: planFor(c, time, now), active: null };
}

/** Рабочие веса из прошлых тренировок для анкеты. Берём последний раз, лучший подход. */
export function knownFromHistory(workouts: Workout[]): Record<string, { w: number; r: number }> {
  const out: Record<string, { w: number; r: number }> = {};
  for (const ex of Object.keys(LABELS.lifts)) {
    const w = workouts.findLast((x) => x.items.some((i) => i.card === cardOf(ex) && i.sets.some((q) => q.done && q.kg > 0 && q.reps > 0)));
    const sets = w?.items.find((i) => i.card === cardOf(ex))?.sets.filter((q) => q.done && q.kg > 0 && q.reps > 0) ?? [];
    const best = sets.sort((x, y) => engine.e1rm(y.kg, y.reps) - engine.e1rm(x.kg, x.reps))[0];
    if (best) out[ex] = { w: best.kg, r: Math.min(30, best.reps) };
  }
  return out;
}

// ---------------- своя программа

/** Упражнения, которые можно поставить в свою программу. Остальные мешают больному месту, требуют инвентаря или опыта. */
export const ownChoice = (p: BrainProfile) => Object.values(EX).filter((e) => engine.fits(e, inGym(p)));
/** В зале тренажёр могли не отметить в анкете. В свою программу его ставят осознанно, поэтому показываем все. */
const inGym = (p: BrainProfile): BrainProfile => (p.place === 'gym' || p.place === 'mixed' ? { ...p, equipment: [...new Set([...p.equipment, ...GYM_KIT])] } : p);

/** О чём предупредить. Запрещать не запрещаем: опасное уже убрано из выбора. */
export function ownWarnings(spec: OwnProgram, p: BrainProfile): string[] {
  const out: string[] = [];
  const sessions = ownSessions(spec, p);
  for (const s of sessions) {
    const min = engine.minutes(s.items);
    if (min > Math.max(90, p.session_min + 15)) out.push(`«${s.name}» займёт около ${min} минут. Обычно лучше уложиться в ${Math.max(60, p.session_min)}.`);
  }
  const volume = engine.volume(sessions, sessions.length);
  const limit = { novice: 12, inter: 20, adv: 25 }[engine.expOf(p)];
  const much = Object.entries(volume).filter(([, n]) => n > limit).map(([m, n]) => `${LABELS.muscles[m].toLowerCase()} ${Math.round(n)}`);
  if (much.length) out.push(`Много подходов в неделю для твоего опыта: ${much.join(', ')}. Начни с меньшего, прибавить можно потом.`);
  const n = engine.pickDays(p);
  if (spec.days.length > n) out.push(`При твоём опыте и восстановлении разумнее ${n} тренировки в неделю.`);
  for (const [ex, k] of Object.entries(p.known)) for (const i of spec.days.flatMap((d) => d.items)) {
    if (i.ex === ex && i.kg && engine.e1rm(i.kg, i.lo) > engine.e1rm(k.w, k.r) * 1.05) out.push(`${EX[ex].name}: ${i.kg} кг на ${i.lo} больше, чем ты указал в анкете.`);
  }
  if (!spec.days.flatMap((d) => d.items).some((i) => ['hpull', 'vpull'].includes(EX[i.ex].slot))) out.push('Нет ни одной тяги на спину. Добавь её, чтобы плечи работали ровно.');
  return out;
}

function ownSessions(spec: OwnProgram, p: BrainProfile) {
  registerOwn(spec);
  return spec.days.map((d, si) => ({
    name: d.name,
    items: d.items.map((x, k): Item => {
      const e = EX[x.ex];
      const it = engine.makeItem(`${si}:${x.ex}`, { slot: e.slot, sets: x.sets, lo: x.lo, hi: x.hi, main: k < 2, opt: false }, e, PROGRAM[OWN], p);
      // Подходы, повторы и отдых остаются такими, как их задал человек.
      Object.assign(it, { sets: x.sets, lo: x.lo, hi: x.hi, rest: x.rest, target: x.lo });
      if (x.kg && weighted(e)) Object.assign(it, { w: x.kg, floor: Math.min(it.floor, x.kg), e1: null });
      return it;
    }),
  }));
}

export function startOwn(s: State, b: Brain, spec: OwnProgram, time: string, now: number): Patch {
  mayTrain(s);
  const c = structuredClone(b.client);
  // Поставил в программу тренажёр, которого не было в анкете: значит, он в зале есть.
  const p = c.profile!;
  for (const { ex } of spec.days.flatMap((d) => d.items)) {
    if (!engine.fits(EX[ex], p)) p.equipment = [...new Set([...p.equipment, ...EX[ex].equip[0].filter((x) => GYM_KIT.includes(x))])];
  }
  const n = Math.min(spec.days.length, p.days.length);
  const built = { program: OWN, n, sessions: ownSessions(spec, p), cut: 0, missing: [], fit: 1, volume: {}, minutes: [] };
  const fresh = training.newState(built, p, dayKey(now));
  // Вес, который человек вписал сам, важнее накопленного.
  const typed = new Map(fresh.sessions.flatMap((x) => x.items).filter((i) => i.w).map((i) => [i.key, i.w]));
  c.state = training.carry(b.client.state, fresh);
  c.state.sessions = pinOwn(c.state.sessions, p.targets);
  for (const i of c.state.sessions.flatMap((x) => x.items)) if (typed.has(i.key)) i.w = typed.get(i.key)!;
  if (b.client.state) c.state.last = b.client.state.last;
  seedFromHistory(c, s.workouts, now);
  return { brain: { ...b, own: spec, client: c }, plan: planFor(c, time, now), active: null };
}

// ---------------- день

/** Раз в год возраст растёт сам. Подросток остаётся в своей группе, пока не пройдёт анкету заново. */
function grow(b: Brain, today: string): Brain {
  const p = b.client.profile;
  const next = `${Number(b.aged.slice(0, 4)) + 1}${b.aged.slice(4)}`;
  if (!p || today < next || p.age === 17 || p.age >= 90) return b;
  return grow({ ...b, aged: next, client: { ...b.client, profile: { ...p, age: p.age + 1 } } }, today);
}

export interface Day { patch: Patch; home: Home }
/** Что сегодня. patch пустой, если сохранять нечего: учитывает перерыв, пропуски и возраст. */
export function day(s: State, now: number): Day {
  const today = dayKey(now);
  const b = grow(s.brain!, today);
  const { client: c, home } = api.open(b.client, today);
  enforce(c);
  if (c.state && c.profile && isTeen(c.profile)) home.plan = training.todayPlan(c.state, c.profile);
  if (JSON.stringify(c) === JSON.stringify(s.brain!.client) && b.aged === s.brain!.aged) return { patch: {}, home };
  return { patch: { brain: { ...b, client: c }, plan: syncPlan(s.plan, c) }, home };
}
/** Дни недели в плане всегда те же, что в программе. */
export const syncPlan = (plan: Plan | null, c: Client): Plan | null => (plan && c.state ? { ...plan, days: [...c.state.days].sort() } : null);

export const preQuestions = questions.preQuestions;

/** Слова пакета, в которых упоминается диабет, показали бы болезнь тому, у кого её нет. */
const neutral = (r: Ready): Ready => ({
  ...r, text: r.text.replace('При диабете натощак не начинай: проверь сахар и поешь, как советовал врач.', 'Натощак не начинай: сначала поешь. При диабете проверь сахар, как советовал врач.'),
});
export function check(b: Brain, pre: Answers): Ready {
  return neutral(api.check(b.client, pre).ready);
}

const itemLog = (p: DayPlan['items'][number], teen: boolean): ItemLog => {
  const id = cardOf(p.ex);
  const loaded = weighted(EX[p.ex]) || p.sets.some((x) => !!x.w);
  const start = teen ? Math.min(META[id].start, 10) : META[id].start;
  return {
    slot: id, card: id, key: p.key, loaded, step: teen ? Math.min(1, p.step) : p.step, calibrate: p.calibrate, why: p.why, skipped: false,
    warm: p.warm.map((x) => ({ kg: x.w ?? 0, reps: x.r })),
    rx: { sets: p.sets.length, lo: p.lo, hi: p.hi, unit: p.time ? 'sec' : 'reps', per: '', reserve: [p.rir, p.rir], rest: p.rest },
    // Веса ещё нет: у знакомых упражнений ставим лёгкий старт, остальное человек впишет сам.
    sets: p.sets.map((x) => ({ kg: loaded ? x.w ?? start : 0, reps: x.r, done: false, rir: null })),
  };
};

export function startWorkout(s: State, pre: Answers, now: number): Patch {
  mayTrain(s);
  const { client: c, workout: w } = api.startWorkout(day(s, now).patch.brain?.client ?? s.brain!.client, pre, dayKey(now));
  const plan = s.plan!;
  const mine = s.workouts.filter((x) => x.runId === plan.runId).length;
  const teen = isTeen(c.profile!);
  const active: Active = {
    index: 0, rest: null,
    workout: {
      id: `w${now}`, runId: plan.runId, programId: plan.programId, day: w.plan.session, week: Math.floor(mine / plan.days.length) + 1, kind: 'full',
      startedAt: now, endedAt: 0, brain: w.id, name: w.plan.name, items: w.plan.items.map((i) => itemLog(i, teen)),
    },
  };
  return { brain: { ...s.brain!, client: c }, active };
}

/** Удалить начатую тренировку без записи: программа остаётся на том же месте. */
export function cancelWorkout(s: State): Patch {
  const id = s.active?.workout.brain;
  const open = id !== undefined && s.brain?.client.workouts.some((w) => w.id === id && w.status === 'active');
  const back = undoSwaps(s.active?.swaps, open ? api.cancelWorkout(s.brain!.client, id!) : s.brain!.client);
  return { active: null, brain: { ...s.brain!, client: back } };
}

export const postpone = (s: State, days: 1 | 2 | 3 | 7, now: number): Patch => ({ brain: { ...s.brain!, client: api.postpone(s.brain!.client, days, dayKey(now)) } });

function undoSwaps(swaps: Active['swaps'], c: Client): Client {
  if (!swaps?.length || !c.state) return c;
  const r = structuredClone(c);
  for (const { key, item } of [...swaps].reverse()) for (const x of r.state!.sessions) {
    const k = x.items.findIndex((i) => i.key === key);
    if (k >= 0) x.items[k] = structuredClone(item) as Item;
  }
  return r;
}

export function swapList(s: State, item: ItemLog): string[] {
  const w = s.active!.workout;
  const here = new Set(w.items.map((i) => i.card));
  const { profile: p, state } = s.brain!.client;
  const it = state!.sessions[w.day].items.find((i) => i.key === item.key)!;
  const more = MACHINES.filter((e) => e.slot === it.slot && !state!.banned.includes(e.id) && engine.fits(e, p!)).map((e) => e.id);
  return [...api.swapList(s.brain!.client, w.day, item.key!).map((e) => cardOf(e.ex)), ...more].filter((id) => !here.has(id));
}

/** Замена посреди тренировки. keep: до конца программы, иначе только сегодня. Подходы других упражнений остаются. */
export function swapNow(s: State, n: number, to: string, keep: boolean, now: number): Patch {
  const a = s.active!;
  const w = a.workout;
  const key = w.items[n].key!;
  const open = s.brain!.client.workouts.find((x) => x.id === w.brain)!;
  const was = s.brain!.client.state!.sessions[w.day].items.find((i) => i.key === key);
  let c = api.cancelWorkout(s.brain!.client, open.id);
  const e = brainOf(to)!;
  if (isMachine(e.id)) {
    // Пакет этих тренажёров не знает, поэтому ставим сами по тем же правилам.
    c = structuredClone(c);
    const items = c.state!.sessions[w.day].items;
    const k = items.findIndex((i) => i.key === key);
    items[k] = engine.makeItem(key, { ...items[k] }, e, PROGRAM[c.state!.program], c.profile!);
  } else c = api.swapExercise(c, w.day, key, e.id);
  seedFromHistory(c, s.workouts, now);
  enforce(c);
  const next = api.startWorkout(c, { ...open.pre, sore: list(open.pre.sore) }, open.day);
  const fresh = next.workout.plan.items.find((i) => i.key === key);
  if (!fresh) return {};
  // Остальные упражнения начатой тренировки не трогаем, даже если план дня чуть сдвинулся.
  const nw = next.client.workouts.find((x) => x.id === next.workout.id)!;
  nw.plan.items = open.plan.items.map((i) => (i.key === key ? fresh : i));
  const items = w.items.map((i, k) => (k === n ? { ...itemLog(fresh, isTeen(c.profile!)), slot: i.slot } : i));
  const first = a.swaps?.some((x) => x.key === key);
  const swaps = keep ? (a.swaps ?? []).filter((x) => x.key !== key) : first ? a.swaps : [...(a.swaps ?? []), { key, item: was }];
  return { brain: { ...s.brain!, client: next.client }, active: { ...a, swaps, workout: { ...w, brain: nw.id, items } } };
}

const painOnly = (i: ItemLog) => (i.pain ?? 0) >= 4 && !i.sets.some((x) => x.done);
/** Наши подходы в виде отчёта для пакета. */
export function logsOf(w: Workout): Logs {
  const out: Logs = {};
  for (const i of w.items) {
    if (!i.key) continue;
    const done = i.sets.filter((x) => x.done);
    const sets = done.map((x) => ({ w: i.loaded && x.kg > 0 ? x.kg : null, r: x.reps }));
    // Боль до первого подхода тоже отчёт: иначе упражнение вернулось бы в следующий раз без изменений.
    if (painOnly(i)) sets.push({ w: i.loaded ? i.sets[0]?.kg || 1 : null, r: 0 });
    out[i.key] = { sets, rir: done.at(-1)?.rir ?? null, form: !i.sloppy, pain: i.pain ?? 0 };
  }
  return out;
}

/** Боль, болезнь и больные мышцы нужны только для решения на сегодня. После тренировки их не храним, тексты тоже. */
function tidy(w: BrainWorkout, last: boolean): BrainWorkout {
  if (w.status === 'active') return w;
  const items = w.plan.items.map((i) => ({ key: i.key, ex: i.ex, name: i.name, slot: i.slot, main: i.main, time: i.time, goal: i.goal, attempt: i.attempt, mode: i.mode, sets: [], warm: [] }));
  const logs = Object.fromEntries(Object.entries(w.logs).map(([k, x]) => [k, { sets: x.sets, rir: x.rir ?? null }]));
  return {
    ...w, logs, comment: '',
    pre: { ...w.pre, pain: 0, sore: [], alarm: 'none', food: '' },
    ready: { score: w.ready.score, mode: w.ready.mode, reasons: [], text: '' },
    plan: { ...w.plan, notes: [], items: items as unknown as DayPlan['items'] },
    result: w.result && (last ? w.result : { ...w.result, decisions: [], notes: [], goals: [] }),
  };
}

const TEEN_NOTES = new Set(['Больше объёма']);
export function finishWorkout(s: State, w: Workout, comment: string): Patch {
  const b = s.brain!;
  let c = b.client;
  const own = c.state?.program === OWN;
  const today = c.workouts.find((x) => x.id === w.brain)!.day;
  // Свою программу пакет не пересобирает: считаем, что восстановление сегодня уже учтено.
  if (own) c = { ...c, profile: { ...c.profile!, live: { sleep_h: c.profile!.sleep_h, stress: c.profile!.stress, day: today } } };
  const r = api.finishWorkout(c, w.brain!, { logs: logsOf(w), comment });
  // Подхода с болью на деле не было: силу по нему не считаем.
  for (const { key } of w.items.filter(painOnly)) {
    const [was, now] = [b.client.state!, r.client.state!].map((x) => x.sessions.flatMap((q) => q.items).find((i) => i.key === key));
    if (was && now && was.ex === now.ex) Object.assign(now, { e1: was.e1, best: was.best });
  }
  c = undoSwaps(s.active?.swaps, r.client);
  // Пакет знает только несколько точных фраз, поэтому опасные признаки ищем сами.
  const said = c.workouts.find((x) => x.id === w.brain)!.result!;
  said.notes = said.notes.filter((n) => n.t !== DANGER_NOTE);
  if (isDanger(comment)) said.notes.unshift({ t: DANGER_NOTE, d: DANGER_TEXT, src: 'aha' });
  if (isTeen(c.profile!)) {
    const res = c.workouts.find((x) => x.id === w.brain)!.result!;
    res.notes = res.notes.filter((n) => !TEEN_NOTES.has(n.t));
    for (const i of c.state!.sessions.flatMap((x) => x.items)) {
      const d = res.decisions.find((x) => x.key === i.key);
      if (d && i.mode === 'reps' && i.hi > TEEN.hi) d.text = `Верх взят. Держим ${TEEN.hi} повторов и чистую технику.`;
      else if (d && d.act === 'found' && i.mode !== 'time') d.text = `Рабочий вес найден: ${String(i.w).replace('.', ',')} кг.`;
    }
  }
  enforce(c);
  c.workouts = c.workouts.map((x, k, all) => tidy(x, k === all.length - 1));
  return { brain: { ...b, client: c }, plan: syncPlan(s.plan, c), workouts: [...s.workouts, w], active: null };
}

export const resultOf = (s: State, w: Workout) => s.brain?.client.workouts.find((x) => x.id === w.brain)?.result;

/** Ответ на предложение сменить программу. Новая программа начинает новую штангу, прежняя остаётся в истории. */
export function answerProposal(s: State, accept: boolean, now: number): Patch {
  const c = api.answerProposal(s.brain!.client, accept, dayKey(now));
  enforce(c);
  if (!accept) return { brain: { ...s.brain!, client: c } };
  seedFromHistory(c, s.workouts, now);
  enforce(c);
  return { brain: { ...s.brain!, client: c }, plan: planFor(c, s.plan!.time, now) };
}

/** Убранное из-за боли упражнение снова можно поставить через замену. Само оно в план не вернётся. */
export function unban(s: State, ex: string): Patch {
  const c = structuredClone(s.brain!.client);
  if (c.state) c.state.banned = c.state.banned.filter((x) => x !== ex);
  return { brain: { ...s.brain!, client: c } };
}

/** Вес тела в дневнике. План пересчитываем, если вес заметно изменился: от него зависят подсказки и выбор упражнений. */
export function bodyWeight(b: Brain, kg: number, busy: boolean, now: number): Brain {
  const p = b.client.profile;
  if (!p || isTeen(p) || kg < 30 || kg > 250) return b;
  if (busy || Math.abs(kg - p.weight_kg) < p.weight_kg * 0.03) return b;
  return saveAnswers(b, { ...answersOf(p), weight_kg: kg }, isCareful(p), now).brain;
}

// ---------------- хранение

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const okItem = (i: unknown) => isObj(i) && typeof i.ex === 'string' && !!EX[i.ex] && typeof i.key === 'string' && Number.isFinite(i.sets) && Number.isFinite(i.target);
function okOwn(o: unknown): o is OwnProgram {
  return isObj(o) && typeof o.name === 'string' && Array.isArray(o.days) && o.days.length > 0 && o.days.every((d) =>
    isObj(d) && typeof d.name === 'string' && Array.isArray(d.items) && d.items.every((i) =>
      isObj(i) && typeof i.ex === 'string' && !!EX[i.ex] && [i.sets, i.lo, i.hi, i.rest].every(Number.isFinite) && (i.kg === null || Number.isFinite(i.kg))));
}
/** Проверяет сохранённую базу. Заодно открывает свою программу, чтобы по ней можно было считать. */
export function parseBrain(x: unknown): x is Brain {
  if (!isObj(x) || typeof x.aged !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(x.aged) || !isObj(x.client)) return false;
  if (x.own !== null && !okOwn(x.own)) return false;
  const c = x.client;
  if (c.version !== 1 || !Array.isArray(c.workouts) || !Array.isArray(c.body)) return false;
  if (c.profile !== null) {
    if (!isObj(c.profile) || ![c.profile.health_flags, c.profile.limitations, c.profile.equipment, c.profile.priorities].every(Array.isArray)) return false;
    if (Object.keys(engine.validate(answersOf(c.profile as unknown as BrainProfile)).errors).length) return false;
  }
  const okWorkout = (w: unknown) => isObj(w) && Number.isFinite(w.id) && typeof w.day === 'string' && isObj(w.pre) && isObj(w.ready) && isObj(w.logs) && isObj(w.plan) &&
    Array.isArray(w.plan.items) && w.plan.items.every((i) => isObj(i) && typeof i.ex === 'string' && !!EX[i.ex]);
  if (!c.workouts.every(okWorkout)) return false;
  if (c.state !== null) {
    const st = c.state;
    if (!isObj(st) || !Array.isArray(st.sessions) || !st.sessions.length || !Array.isArray(st.days) || !Array.isArray(st.banned) || !Array.isArray(st.history)) return false;
    if (!st.sessions.every((q) => isObj(q) && typeof q.name === 'string' && Array.isArray(q.items) && q.items.length > 0 && q.items.every(okItem))) return false;
    if (st.program === OWN ? !x.own : !(typeof st.program === 'string' && PROGRAM[st.program])) return false;
  }
  registerOwn(x.own as OwnProgram | null);
  return true;
}
