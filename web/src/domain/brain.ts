/**
 * Тренировки по новой базе: анкета, выбор программы, проверка перед тренировкой, рост нагрузки.
 * Считает пакет «База», здесь только правила NewLife поверх него и перевод в наш формат записей.
 */
import {
  BrainError, client as api, engine, EX, LABELS, PROGRAM, questions, setRules, training, weighted,
  type Client, type Exercise, type Home, type Program, type Item, type Logs, type Plan as DayPlan, type Profile as BrainProfile, type Ready, type Workout as BrainWorkout,
} from '@baza/brain';
import { BAZA_SIDE, brainOf, cardOf, teenExercise } from '../content/baza';
import { GYM_KIT, isMachine, MACHINES, TWISTS } from '../content/machines';
import { firstKg, hasKg, META, ONE_SIDE } from '../content/exerciseMeta';
import { DANGER_NOTE, DANGER_TEXT, isDanger } from '../content/danger';
import { card } from '../content/kb';
import { pinOwn } from './goals';
import { canTrain, isMinor } from './levels';
import { dayKey } from './practices';
import { CHILD_PROGRAM, isBaza, OWN, program, registerOwn } from './programs';
import { position, withDays } from './session';
import { isCount, isDay, isList, isNum, isObj, isText, isWeekdays } from './shape';
import type { Active, AgeGroup, Brain, ItemLog, OwnProgram, Plan, State, Workout } from './types';

export type Answers = Record<string, unknown>;
type Patch = Partial<State>;

type Session = NonNullable<Client['state']>['sessions'][number];

const TEEN = { sets: 2, lo: 10, hi: 15, rir: 3 };
export const isTeen = (p: Pick<BrainProfile, 'age'>) => p.age < 18;

export const teenProgram = (x: Program) => x.id !== OWN && x.kind === 'modern' && x.mode === 'double' && x.sex === 'any' && !x.lifts.length && (x.exp.novice ?? 0) >= 2;

/** Тренажёры, которых нет в пакете: только для зала, а при щадящем режиме без скручиваний под нагрузкой. */
const machineFits = (id: string, p: BrainProfile) => !isMachine(id) || ((p.place === 'gym' || p.place === 'mixed') && !(TWISTS.has(id) && isCareful(p)));

/** До 18 лет повторы всегда 10–15 с запасом от 3. Упражнение, которое столько раз не сделать, не ставим. */
function teenCanDo(e: Exercise, p: BrainProfile): boolean {
  if (e.unit === 'rep' && e.hi < TEEN.lo) return false;
  if (!e.need) return true;
  return ((e.need.startsWith('pull') ? p.max_pullups : p.max_pushups) ?? 0) >= TEEN.lo + TEEN.rir;
}

const BAR = 20;
const BAR_LIKE: Record<string, string> = { hpress: 'bench', ipress: 'bench', vpress: 'bench', squat: 'squat', lunge: 'squat', hinge: 'deadlift', glute: 'deadlift' };
/** Пустой гриф весит 20 кг. Если рабочий вес по анкете ниже, штангу не ставим: возьмём гантели или тренажёр. */
function tooLightForBar(e: Exercise, p: BrainProfile): boolean {
  const k = e.load === 'barbell' && p.known[e.id]?.w ? p.known[e.id] : e.load === 'barbell' ? p.known[BAR_LIKE[e.slot]] : undefined;
  return !!k?.w && engine.e1rm(k.w, k.r) / (1 + (e.lo + 2) / 30) < BAR;
}

setRules({
  program: (prog, p) => (!isTeen(p) || teenProgram(prog) ? '' : 'до 18 лет открыты только начальные программы'),
  exercise: (e, p) => machineFits(e.id, p) && !tooLightForBar(e, p) && (!isTeen(p) || (teenExercise(e) && teenCanDo(e, p) && (card(cardOf(e.id))?.min_age ?? 0) < 18)),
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
  // Вписали повторы, но не вес: такой подход ничего не говорит, его не берём.
  const known = Object.fromEntries(Object.entries((raw.known ?? {}) as Record<string, { w?: number | null; r?: number | null }>).filter(([, x]) => x?.w).map(([k, x]) => [k, { w: x.w, r: x.r ?? 1 }]));
  const a = questions.toProfile({ ...raw, known, ...(teen && TEEN_ANSWERS), health_flags: careful ? [...CAREFUL] : ['none'], doctor_ok: true });
  const old = b.client.profile;
  const own = b.client.state?.program === OWN;
  // Перешёл из зала домой: вопрос о максимумах не задаём, но прежние помним.
  if (!teen && old && !questions.questions(raw).some((q) => q.screen === 'known')) a.known = { ...old.known };
  try {
    const r = api.saveProfile(own ? { ...b.client, state: null } : b.client, a, today);
    let changes = r.changes;
    if (own) [r.client.state, changes] = replaceUnfit(b.client.state!, r.client.profile!);
    // Пакет не нашёл, чем заполнить день: оставляем программу и меняем только лишнее.
    else if (b.client.state && !r.client.state) [r.client.state, changes] = replaceUnfit(b.client.state, r.client.profile!);
    // Стало меньше 18: прежняя взрослая программа не подходит, даже если её облегчить.
    if (teen && r.client.state && (own || !teenProgram(PROGRAM[r.client.state.program]))) { r.client.state = null; changes = []; }
    enforce(r.client);
    return { brain: { ...b, client: r.client, aged: old?.age === r.client.profile!.age ? b.aged : today }, changes, errors: {} };
  } catch (e) {
    if (e instanceof BrainError) return { brain: b, changes: [], errors: Object.keys(e.fields ?? {}).length ? e.fields! : { _: e.message } };
    throw e;
  }
}

/** Что поставить вместо упражнения, которое теперь нельзя: сначала то же движение, потом похожее. */
function substitute(st: NonNullable<Client['state']>, day: number, i: Item, p: BrainProfile): Item | null {
  const here = new Set(st.sessions[day].items.map((x) => x.ex));
  const pool = [...training.swapOptions(st, day, i.key, p), ...MACHINES.filter((e) => e.slot === i.slot && engine.fits(e, p))];
  const e = pool.find((x) => !here.has(x.id) && !st.banned.includes(x.id));
  return e ? { ...engine.makeItem(i.key, { ...i }, e, PROGRAM[st.program], p), sets: i.sets, rest: i.rest } : null;
}
/** Программу не пересобираем: меняем только то, что теперь нельзя, на похожее. День никогда не остаётся пустым. */
export function replaceUnfit(old: NonNullable<Client['state']>, p: BrainProfile): [NonNullable<Client['state']>, string[]] {
  const st = structuredClone(old);
  const gone: string[] = [], came: string[] = [];
  st.sessions.forEach((s, day) => {
    for (const i of [...s.items]) {
      if (engine.fits(EX[i.ex], p)) continue;
      const to = substitute(st, day, i, p);
      gone.push(EX[i.ex].name);
      if (to) came.push(EX[to.ex].name);
      s.items.splice(s.items.indexOf(i), 1, ...(to ? [to] : []));
      if (s.items.length) continue;
      const e = ['abs', 'glute', 'hpull', 'hpress', 'mob'].flatMap((slot) => engine.candidates(slot, p, st.banned))[0];
      s.items.push(e ? engine.makeItem(i.key, { ...i, slot: e.slot }, e, PROGRAM[st.program], p) : i);
      if (e) came.push(EX[e.id].name);
    }
  });
  const n = Math.min(old.sessions.length, p.days.length);
  const say = (t: string, x: string[]) => (x.length ? [`${t}: ${[...new Set(x)].join(', ')}.`] : []);
  return [{ ...st, n, days: engine.spreadDays(p.days, n) }, [...say('Убрал', gone), ...say('Поставил', came)]];
}

/** До 18 лет: не больше двух подходов, 10–15 повторов, запас от трёх. Пакет этого не знает, поэтому поправляем после каждого его шага. */
export function enforce(c: Client): void {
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

/** Дома есть турник или резинки: программы, где они заняты, идут раньше тех, где они лежат без дела. Порядок внутри каждой части прежний. */
const HOME_GEAR = ['pullup_bar', 'bands'];
function withGear<T extends { sessions: { items: { ex: string }[] }[] }>(list: T[], p: BrainProfile): T[] {
  const mine = HOME_GEAR.filter((x) => p.equipment.includes(x));
  if (p.place !== 'home' || !mine.length || p.equipment.some((x) => x !== 'none' && !HOME_GEAR.includes(x))) return list;
  const share = (o: T) => { const all = o.sessions.flatMap((s) => s.items); return all.filter((i) => EX[i.ex].equip.every((e) => e.some((x) => mine.includes(x)))).length / all.length; };
  const uses = list.filter((o) => share(o) > 0);
  // Одно упражнение на всю программу это ещё не занятый турник: сначала те, где с ним хотя бы шестая часть.
  const many = uses.filter((o) => share(o) >= 1 / 6);
  return [...many, ...uses.filter((o) => !many.includes(o)), ...list.filter((o) => !uses.includes(o))];
}
export function options(b: Brain) {
  const r = api.options(b.client);
  r.options.forEach((o) => teenView(o, b.client.profile!));
  r.options = withGear(r.options, b.client.profile!);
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
export function seedFromHistory(c: Client, workouts: Workout[], now: number): void {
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

const stopped = (s: State) => s.hurts.some((h) => h.kind === 'stop');
export const mayStart = (s: State) => { mayTrain(s); if (stopped(s)) throw new Error('Сначала покажись врачу: были тревожные признаки.'); };
const mayTrain = (s: State) => { if (!canTrain(s.profile)) throw new Error(s.profile?.age === 'u14' ? 'Эти программы с 14 лет.' : 'Сначала нужно разрешение врача.'); };
/** Можно ли этому человеку его нынешнюю программу: по возрасту, здоровью и допуску. */
function planAllowed(s: State): boolean {
  const { profile, plan, brain } = s;
  if (!plan) return true;
  if (!profile || profile.access !== 'program') return false;
  if (!isBaza(plan.programId)) return oldAllowed(profile.age, plan.programId);
  const p = brain?.client.profile, st = brain?.client.state;
  // Возраст в анкете и в программе должен сходиться: в копии его могли поменять только в одном месте.
  return canTrain(profile) && !!p && !!st && isTeen(p) === isMinor(profile.age) && (!isTeen(p) || teenProgram(PROGRAM[st.program]));
}
/** Старые программы: до 14 лет одна детская, до 18 только начальные. */
export const oldAllowed = (age: AgeGroup, id: string) => (age === 'u14' ? id === CHILD_PROGRAM : age === '18+' || program(id).beginner);
/** Программу, которую открыли в обход возраста или врача, снимаем. Записи и веса остаются. */
export function lockProgram(s: State): State {
  const x = s.peak && s.profile && isMinor(s.profile.age) ? { ...s, peak: null } : s;
  return planAllowed(x) ? x : { ...x, plan: null, active: null, peak: null, brain: x.brain && { ...x.brain, client: { ...x.brain.client, state: null } } };
}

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

/** Своя программа, какой она стала сейчас: с набранными весами и заменами. Её и открываем для правки. */
export function ownNow(b: Brain | null | undefined): OwnProgram | null {
  const st = b?.client.state;
  if (!b?.own || st?.program !== OWN) return b?.own ?? null;
  return { name: b.own.name, days: st.sessions.map((d) => ({ name: d.name, items: d.items.map((i) => ({ ex: i.ex, sets: i.sets, lo: i.lo, hi: i.hi, rest: i.rest, kg: i.w ?? null })) })) };
}
/** Программу правят на ходу: штанга, недели и веса продолжаются. */
export const ownGoing = (s: State) => s.brain?.client.state?.program === OWN && !!s.plan && s.plan.programId === OWN && !position(s.plan, s.workouts).finished;

const GROWN = ['w', 'target', 'stall', 'e1', 'best', 'ramp', 'base', 'tm', 'wave', 'pains', 'n'] as const;
/** Правка своей программы не стирает набранное: переносим вес, повторы и счёт каждого упражнения, которое осталось. */
function keepGrown(sessions: Session[], old: Session[]): void {
  const was = old.flatMap((q, d) => q.items.map((i) => ({ i, d })));
  sessions.forEach((q, d) => q.items.forEach((i) => {
    const same = was.filter((x) => x.i.ex === i.ex);
    const o = (same.find((x) => x.d === d) ?? same[0])?.i;
    if (!o) return;
    // Человек вписал другой вес: счёт повторов начинаем с него.
    const typed = i.w !== o.w && i.w ? i.w : null;
    for (const k of GROWN) Object.assign(i, { [k]: o[k] });
    if (typed) Object.assign(i, { w: typed, base: typed, stall: 0, target: i.lo });
    else i.target = Math.max(i.lo, Math.min(i.hi, o.target));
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
  const old = b.client.state;
  if (old && ownGoing(s)) {
    keepGrown(fresh.sessions, old.sessions);
    c.state = { ...old, n, sessions: pinOwn(fresh.sessions, p.targets), days: n === old.n && old.days.every((d) => p.days.includes(d)) ? old.days : fresh.days };
    if (n !== old.n) Object.assign(c.state, { weeks_before: training.weekOf(old) - 1, n_from: old.done, deload: Math.min(old.deload, n) });
    seedFromHistory(c, s.workouts, now);
    return { brain: { ...b, own: spec, client: c }, plan: { ...syncPlan(s.plan, c, s.workouts)!, time }, active: null };
  }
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
  return { patch: { brain: { ...b, client: c }, plan: syncPlan(s.plan, c, s.workouts) }, home };
}
/** Дни недели в плане всегда те же, что в программе. */
export const syncPlan = (plan: Plan | null, c: Client, all: Workout[]): Plan | null => (plan && c.state ? withDays(plan, c.state.days, all) : null);

export const preQuestions = questions.preQuestions;

/** Слова пакета, в которых упоминается диабет, показали бы болезнь тому, у кого её нет. */
const neutral = (r: Ready): Ready => ({
  ...r, text: r.text.replace('При диабете натощак не начинай: проверь сахар и поешь, как советовал врач.', 'Натощак не начинай: сначала поешь. При диабете проверь сахар, как советовал врач.'),
});
export function check(b: Brain, pre: Answers): Ready {
  return neutral(api.check(b.client, pre).ready);
}

const itemLog = (p: DayPlan['items'][number], who: BrainProfile): ItemLog => {
  const teen = isTeen(who);
  const id = cardOf(p.ex);
  const loaded = weighted(EX[p.ex]) || p.sets.some((x) => !!x.w);
  const start = firstKg(id, who);
  return {
    slot: id, card: id, key: p.key, loaded, step: teen ? Math.min(1, p.step) : p.step, calibrate: p.calibrate, why: p.why, skipped: false,
    warm: p.warm.map((x) => ({ kg: x.w ?? 0, reps: x.r })),
    ...(p.sets.at(-1)?.w && { plan: Math.max(...p.sets.map((x) => x.w ?? 0)) }),
    rx: { sets: p.sets.length, lo: p.lo, hi: p.hi, unit: p.time ? 'sec' : 'reps', per: ONE_SIDE[id] ?? BAZA_SIDE[p.ex] ?? '', reserve: [p.rir, p.rir], rest: p.rest },
    // Веса ещё нет: у знакомых упражнений ставим лёгкий старт, остальное человек впишет сам.
    sets: p.sets.map((x) => ({ kg: loaded ? x.w ?? start : 0, reps: x.r, done: false, rir: null })),
  };
};

export function startWorkout(s: State, pre: Answers, now: number): Patch {
  mayStart(s);
  const { client: c, workout: w } = api.startWorkout(day(s, now).patch.brain?.client ?? s.brain!.client, pre, dayKey(now));
  const plan = s.plan!;
  const mine = s.workouts.filter((x) => x.runId === plan.runId).length;
  const active: Active = {
    index: 0, rest: null,
    workout: {
      id: `w${now}`, runId: plan.runId, programId: plan.programId, day: w.plan.session, week: Math.floor(mine / plan.days.length) + 1, kind: 'full', ...((w.ready.mode === 'easy' || w.plan.deload) && { easy: true }),
      startedAt: now, endedAt: 0, brain: w.id, name: w.plan.name, items: w.plan.items.map((i) => itemLog(i, c.profile!)),
    },
  };
  return { brain: { ...s.brain!, client: c }, active };
}

/** Уже позанимался и хочет просто записать: о самочувствии не спрашиваем, берём обычное для человека. */
export function startLogged(s: State, now: number): Patch {
  const p = s.brain!.client.profile!;
  return startWorkout(s, { sleep_h: p.sleep_h, meals: 3, last_meal_h: 2, food_kind: 'full', energy: 3, sore: ['none'], activity: 'none', stress: Math.min(2, p.stress), pain: 0, alarm: 'none' }, now);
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
  const items = w.items.map((i, k) => (k === n ? { ...itemLog(fresh, c.profile!), slot: i.slot } : i));
  // Помним самое первое упражнение на этом месте: отмена вернёт его, даже если замен было несколько.
  const first = a.swaps?.find((x) => x.key === key);
  const swaps = [...(a.swaps ?? []).filter((x) => x.key !== key), { key, item: first?.item ?? was, ...(keep && { keep }) }];
  // Боль записываем за тем упражнением, в котором она была: замена её не отменяет.
  const hurt = (w.items[n].pain ?? 0) >= 4 && w.items[n].card === cardOf((first?.item as Item | undefined)?.ex ?? was!.ex);
  if (hurt) {
    const x = swaps.at(-1)!;
    const item = structuredClone(x.item) as Item;
    item.pains += 1;
    x.item = item;
    // Второй раз подряд: упражнение уходит из программы, замена остаётся.
    if (item.pains >= 2) {
      x.keep = true;
      const st = next.client.state!;
      st.banned = [...new Set([...st.banned, item.ex])].sort();
    }
  }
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

/** Свою программу меняет только человек: упражнения, подходы и отдых остаются его. Растут вес и повторы. Замену из-за боли не трогаем. */
function keepOwnShape(old: NonNullable<Client['state']>, c: Client, id: number): void {
  const res = c.workouts.find((x) => x.id === id)!.result!;
  const was = new Map(old.sessions.flatMap((q) => q.items).map((i) => [i.key, i]));
  for (const q of c.state!.sessions) q.items.forEach((i, k) => {
    const o = was.get(i.key);
    const d = res.decisions.find((x) => x.key === i.key);
    if (!o) return;
    if (d?.act === 'swap') {
      const up = i.target === i.lo;
      const target = up ? o.hi : Math.max(1, Math.round(o.target * 0.8));
      q.items[k] = { ...o, target, stall: 0 };
      d.act = up ? 'top' : 'back';
      d.text = up ? 'Верх диапазона взят. Держи его или поставь вариант сложнее в своей программе.' : `Снижаю цель до ${target} и набираем заново.`;
      return;
    }
    if (i.ex !== o.ex) return;
    if (d?.act === 'rest') d.text = 'Второй недобор. Вес тот же, отдохни между подходами на полминуты дольше.';
    Object.assign(i, { sets: o.sets, rest: o.rest });
  });
  res.notes = res.notes.filter((n) => n.t !== 'Больше объёма' && n.t !== 'Меньше объёма');
}

/** Сколько последних тренировок можно отменить с возвратом весов. */
const UNDO = 6;
/** Запись удалили или исправляют: вес и повторы в её упражнениях возвращаем, если позже они не тренировались. */
export function undoWorkout(s: State, id: string): Brain | null {
  const b = s.brain;
  const w = s.workouts.find((x) => x.id === id);
  if (!b || !w || w.brain === undefined) return b;
  const c = structuredClone(b.client);
  const day = c.workouts.find((x) => x.id === w.brain)?.day;
  c.workouts = c.workouts.filter((x) => x.id !== w.brain);
  const was = b.undo?.find((x) => x.id === id)?.state;
  const undo = b.undo?.filter((x) => x.id !== id);
  const st = c.state;
  const here = s.workouts.filter((x) => x.runId === w.runId);
  if (!st || s.plan?.runId !== w.runId) return { ...b, client: c, undo };
  const later = here.slice(here.indexOf(w) + 1);
  const busy = new Set(later.flatMap((x) => x.items.filter((i) => i.sets.some((q) => q.done)).map((i) => i.key)));
  if (was) for (const q of st.sessions) q.items.forEach((i, k) => {
    const o = busy.has(i.key) ? null : was.sessions.flatMap((x) => x.items).find((x) => x.key === i.key);
    if (!o) return;
    // Место с тех пор начали беречь: упражнение, которое его нагружает, не возвращаем.
    if (o.ex !== i.ex) { if (!later.length && engine.fits(EX[o.ex], c.profile!)) q.items[k] = structuredClone(o); } else for (const f of GROWN) Object.assign(i, { [f]: o[f] });
  });
  st.done = Math.max(0, st.done - 1);
  st.since_deload = Math.max(0, st.since_deload - 1);
  st.last = c.workouts.filter((x) => x.status === 'done').at(-1)?.day ?? null;
  if (!later.length) {
    st.pos = Math.max(0, st.pos - 1);
    if (was) Object.assign(st, { deload: was.deload, bad: was.bad, since_deload: was.since_deload, banned: [...was.banned], attempt: was.attempt, not_before: was.not_before, last: was.last, proposal: was.proposal });
    for (const t of Object.values(c.profile?.targets ?? {})) if (t.done && t.done === day) t.done = null;
  }
  return { ...b, client: c, undo };
}

/** Исправить можно последнюю тренировку: открываем её снова со всеми подходами, веса посчитаем заново. */
export const canReopen = (s: State, w: Workout) => !s.active && w.brain !== undefined && s.plan?.runId === w.runId && s.workouts.at(-1)?.id === w.id
  && !!s.brain?.undo?.some((x) => x.id === w.id) && canTrain(s.profile) && !stopped(s);
export function reopenWorkout(s: State, w: Workout): Patch {
  mayStart(s);
  const old = s.brain!.client.workouts.find((x) => x.id === w.brain)!;
  const b = undoWorkout(s, w.id)!;
  let c = b.client;
  const st = c.state!;
  const swaps: NonNullable<Active['swaps']> = [];
  for (const i of w.items) {
    const items = st.sessions[w.day].items;
    const k = items.findIndex((x) => x.key === i.key);
    const e = brainOf(i.card);
    if (k < 0 || !e || items[k].ex === e.id) continue;
    // Замену только на тот день ставим снова, после пересчёта она уйдёт.
    swaps.push({ key: i.key!, item: structuredClone(items[k]) });
    items[k] = engine.makeItem(i.key!, { ...items[k] }, e, PROGRAM[st.program], c.profile!);
  }
  enforce(c);
  const r = api.startWorkout(c, { ...old.pre, sore: list(old.pre.sore) }, old.day);
  c = r.client;
  const { endedAt: _end, ...rest } = w;
  return {
    brain: { ...b, client: c }, workouts: s.workouts.filter((x) => x.id !== w.id),
    active: { index: 0, rest: null, ...(swaps.length && { swaps }), workout: { ...rest, endedAt: 0, brain: r.workout.id } },
  };
}

/** Как прошла тренировка в целом, со слов человека. */
export type Feel = 'easy' | 'ok' | 'hard';
/** «Легко» без ответов о запасе: считаем, что в запасе осталось заметно больше плана. */
export const easyRir = (rx: { reserve: [number, number] }) => Math.min(5, rx.reserve[1] + 2);
function withFeel(w: Workout, feel?: Feel): Workout {
  if (feel !== 'easy') return w;
  return { ...w, items: w.items.map((i) => {
    const k = i.sets.findLastIndex((x) => x.done);
    return k < 0 || i.sets[k].rir !== null || i.rx.unit === 'sec' ? i : { ...i, sets: i.sets.map((x, n) => (n === k ? { ...x, rir: easyRir(i.rx) } : x)) };
  }) };
}

/**
 * «Слишком тяжело»: прибавку отменяем и повторяем ту же нагрузку. Второй раз подряд: лёгкая неделя.
 * Порог и размер разгрузки берём из пакета: две просевшие тренировки при плохом самочувствии.
 */
function tooMuch(before: NonNullable<Client['state']>, c: Client, w: Workout, today: string): void {
  const st = c.state!;
  const res = c.workouts.find((x) => x.id === w.brain)!.result!;
  const was = new Map(before.sessions[w.day].items.map((i) => [i.key, i]));
  st.sessions[w.day].items.forEach((i, k, all) => {
    const o = was.get(i.key);
    const d = res.decisions.find((x) => x.key === i.key);
    const log = w.items.find((x) => x.key === i.key)?.sets.filter((x) => x.done) ?? [];
    if (!o || !d || !log.length || i.mode === 'wave' || !(d.act === 'up' || (d.act === 'swap' && i.target === i.lo))) return;
    const top = Math.max(0, ...log.map((x) => x.kg));
    const less = !!o.w && top > 0 && top < o.w;
    all[k] = { ...o, e1: i.e1, best: i.best, n: i.n, pains: i.pains, ...(less && { w: top, target: Math.max(o.lo, Math.min(o.hi, ...log.map((x) => x.reps))) }) };
    Object.assign(d, { act: 'keep', text: 'Было слишком тяжело: повторим ту же нагрузку, без прибавки.' });
  });
  res.head = 'Сегодня было тяжело. Прибавку отложили.';
  // Лёгкая неделя уже идёт или только что назначена.
  if (before.deload || st.deload || st.not_before) return;
  st.bad = Math.max(st.bad, before.bad + 1);
  if (st.bad < 2) { res.notes.unshift({ t: 'Слишком тяжело', d: 'Такое бывает: сон, стресс, перерыв. Если повторится в следующий раз, неделю сделаем лёгкой.', src: 'product' }); return; }
  st.bad = 0;
  if (PROGRAM[st.program].kind === 'mcrobert') {
    st.not_before = dayKey(new Date(`${today}T12:00`).getTime() + 7 * DAY);
    for (const i of st.sessions.flatMap((x) => x.items)) if (i.w) Object.assign(i, { base: i.w, w: engine.down(i, i.w * 0.9), ...(i.mode === 'cycle' && { ramp: 1 }) });
    res.notes.unshift({ t: 'Неделя отдыха', d: 'Две слишком тяжёлые тренировки подряд. Отдыхаем 7 дней, потом начинаем на 10% легче.', src: 'mcr_books' });
  } else {
    st.deload = st.n;
    res.notes.unshift({ t: 'Лёгкая неделя', d: 'Две слишком тяжёлые тренировки подряд. На следующей неделе половина подходов и вес на 10% меньше, потом вернёмся к рабочим весам.', src: 'bell' });
  }
  res.next = training.upcoming(st, today, 1)[0] ?? null;
}

const TEEN_NOTES = new Set(['Больше объёма']);
export function finishWorkout(s: State, w: Workout, comment: string, feel?: Feel): Patch {
  const b = s.brain!;
  let c = b.client;
  const own = c.state?.program === OWN;
  const today = c.workouts.find((x) => x.id === w.brain)!.day;
  // Свою программу пакет не пересобирает: считаем, что восстановление сегодня уже учтено.
  if (own) c = { ...c, profile: { ...c.profile!, live: { sleep_h: c.profile!.sleep_h, stress: c.profile!.stress, day: today } } };
  const r = api.finishWorkout(c, w.brain!, { logs: logsOf(withFeel(w, feel)), comment });
  // Подхода с болью на деле не было: силу по нему не считаем.
  for (const { key } of w.items.filter(painOnly)) {
    const [was, now] = [b.client.state!, r.client.state!].map((x) => x.sessions.flatMap((q) => q.items).find((i) => i.key === key));
    if (was && now && was.ex === now.ex) Object.assign(now, { e1: was.e1, best: was.best });
  }
  if (feel === 'hard') tooMuch(b.client.state!, r.client, w, today);
  c = undoSwaps(s.active?.swaps?.filter((x) => !x.keep), r.client);
  if (own) keepOwnShape(b.client.state!, c, w.brain!);
  // Пакет знает только несколько точных фраз, поэтому опасные признаки ищем сами.
  const said = c.workouts.find((x) => x.id === w.brain)!.result!;
  said.notes = said.notes.filter((n) => n.t !== DANGER_NOTE && n.t !== 'Заметил в комментарии');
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
  const workouts = [...s.workouts, w];
  const before = undoSwaps(s.active?.swaps?.filter((x) => !x.keep), b.client).state!;
  const undo = [...(b.undo ?? []), { id: w.id, state: before }].slice(-UNDO);
  return { brain: { ...b, client: c, undo }, plan: syncPlan(s.plan, c, workouts), workouts, active: null };
}

export interface Forecast { key: string; card: string; was: string; now: string; dir: 'up' | 'same' | 'down' | 'new'; text: string }
const load = (i: Item) => {
  const n = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');
  if (i.mode === 'wave' && i.tm) return `волна от ${n(i.tm)} кг`;
  if (!i.w && i.mode !== 'reps' && i.mode !== 'time' && weighted(EX[i.ex])) return `вес подберём, ${i.target} раз`;
  return `${i.w ? `${n(i.w)} кг × ` : ''}${i.target}${i.mode === 'time' ? ' с' : i.w ? '' : ' раз'}`;
};
/** Что изменится в следующий раз: было и станет по каждому упражнению. Есть только у последней тренировки. */
export function forecast(s: State, w: Workout): Forecast[] {
  const res = resultOf(s, w);
  const before = s.brain?.undo?.find((x) => x.id === w.id)?.state;
  const st = s.brain?.client.state;
  if (!res || !before || !st || s.workouts.at(-1)?.id !== w.id) return [];
  const find = (q: typeof st, key: string) => q.sessions.flatMap((x) => x.items).find((i) => i.key === key);
  return res.decisions.flatMap((d): Forecast[] => {
    const a = find(before, d.key), b = find(st, d.key);
    const swap = s.hurts.flatMap((h) => h.was).find((x) => x.key === d.key);
    const to = !b && swap?.to ? st.sessions.flatMap((x) => x.items).find((i) => i.ex === swap.to) : undefined;
    if (a && to) return [{ key: d.key, card: cardOf(to.ex), was: EX[a.ex].name, now: load(to), dir: 'new', text: 'Замена, пока бережём больное место.' }];
    if (a && !b && swap) return [];
    if (!a || !b) return [{ key: d.key, card: cardOf(d.ex), was: '', now: '', dir: 'same', text: d.text }];
    const grew = [(b.tm ?? b.w ?? 0) - (a.tm ?? a.w ?? 0), b.target - a.target, b.wave - a.wave].find((x) => x !== 0) ?? 0;
    const dir = b.ex !== a.ex || (!a.w && !a.tm && (b.w || b.tm)) ? 'new' : grew > 0 ? 'up' : grew < 0 ? 'down' : 'same';
    return [{ key: d.key, card: cardOf(b.ex), was: b.ex !== a.ex ? EX[a.ex].name : load(a), now: load(b), dir, text: a.ex === b.ex && a.w && b.w && a.w !== b.w ? d.text.replace(/^Вес тот же, цель/, 'Оставляем вес, который ты взял, цель') : d.text }];
  });
}
/** Где человек в цикле: когда плановая лёгкая неделя и сколько тяжёлых тренировок подряд. */
export function cycle(s: State): { light: boolean; until: number | null; bad: number } | null {
  const st = s.brain?.client.state, p = s.brain?.client.profile;
  if (!st || !p) return null;
  const every = PROGRAM[st.program].deload_every;
  const weeks = every && p.age >= 50 ? Math.max(4, every - 1) : every;
  return { light: !!st.deload, until: weeks && !st.deload ? Math.max(1, weeks * st.n - st.since_deload) : null, bad: st.bad };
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

/** Имя места в программе. Встроенные имена вроде constructor не берём: по ним в таблицах нашлось бы чужое. */
const okKey = (k: unknown): k is string => isText(k) && !(k in {});
const okItem = (i: unknown): i is Item => isObj(i) && isText(i.ex) && !!EX[i.ex] && okKey(i.key) && isCount(i.sets, 100) && i.sets > 0 && isNum(i.target);
function okOwn(o: unknown): o is OwnProgram {
  return isObj(o) && isText(o.name) && Array.isArray(o.days) && o.days.length > 0 && o.days.length <= 7 && o.days.every((d) =>
    isObj(d) && isText(d.name) && Array.isArray(d.items) && d.items.length <= 100 && d.items.every((i) =>
      isObj(i) && isText(i.ex) && !!EX[i.ex] && isCount(i.sets, 100) && [i.lo, i.hi, i.rest].every((n) => isNum(n)) && (i.kg === null || isNum(i.kg))));
}
const okSession = (q: unknown) => isObj(q) && isText(q.name) && Array.isArray(q.items) && q.items.length > 0 && q.items.every(okItem);
const okLog = (l: unknown) => isObj(l) && isList(l.sets, (x): x is object => isObj(x) && (x.w === null || isNum(x.w)) && isNum(x.r), 100);
const okTarget = (t: unknown) => isObj(t) && (t.w === null || isNum(t.w)) && isNum(t.r) && [t.since, t.done].every((d) => d === null || d === undefined || isDay(d));
/** Оставляет только подходящие записи. */
const only = (x: unknown, ok: (v: unknown, k: string) => boolean) => Object.fromEntries(Object.entries(isObj(x) ? x : {}).filter(([k, v]) => ok(v, k)));

/** Проверяет сохранённую базу. Заодно открывает свою программу, чтобы по ней можно было считать. */
export function parseBrain(x: unknown): x is Brain {
  if (!isObj(x) || !isDay(x.aged) || !isObj(x.client)) return false;
  if (x.own !== null && !okOwn(x.own)) return false;
  const c = x.client;
  if (c.version !== 1 || !Array.isArray(c.workouts) || !Array.isArray(c.body)) return false;
  if (c.profile !== null) {
    const p = c.profile;
    if (!isObj(p) || ![p.health_flags, p.limitations, p.equipment, p.priorities].every((v) => isList(v, isText))) return false;
    p.known = only(p.known, (v, k) => !!EX[k] && isObj(v) && isNum(v.w) && isNum(v.r));
    p.targets = only(p.targets, (v, k) => !!EX[k] && okTarget(v));
    if (Object.keys(engine.validate(answersOf(p as unknown as BrainProfile)).errors).length) return false;
  }
  const okWorkout = (w: unknown) => isObj(w) && isNum(w.id, 1e15) && isDay(w.day) && isObj(w.pre) && isObj(w.ready) && isObj(w.logs) && isObj(w.plan) &&
    Array.isArray(w.plan.items) && w.plan.items.every((i) => isObj(i) && isText(i.ex) && !!EX[i.ex] && okKey(i.key));
  if (!c.workouts.every(okWorkout)) return false;
  for (const w of c.workouts) {
    const keys = new Set(w.plan.items.map((i: { key: string }) => i.key));
    w.logs = only(w.logs, (v, k) => keys.has(k) && okLog(v));
    const r = w.result;
    if (r === undefined || r === null) continue;
    if (!isObj(r)) { delete w.result; continue; }
    r.decisions = (Array.isArray(r.decisions) ? r.decisions : []).filter((d: unknown) => isObj(d) && isText(d.key) && isText(d.text) && isText(d.ex) && !!EX[d.ex]);
    r.notes = (Array.isArray(r.notes) ? r.notes : []).filter((n: unknown) => isObj(n) && isText(n.t) && isText(n.d));
    if (!isText(r.head)) r.head = '';
    if (r.goals !== undefined && !isList(r.goals, (g): g is object => isObj(g) && isText(g.lift) && isText(g.text))) delete r.goals;
    if (r.next && !(isObj(r.next) && isDay(r.next.date) && isText(r.next.name))) r.next = null;
  }
  if (c.state !== null) {
    const st = c.state;
    if (!c.profile || !isObj(st) || !Array.isArray(st.sessions) || !st.sessions.length || !st.sessions.every(okSession) || !isWeekdays(st.days) || !Array.isArray(st.banned) || !Array.isArray(st.history)) return false;
    if (st.program === OWN ? !x.own : !(isText(st.program) && PROGRAM[st.program])) return false;
    // Мелочи чиним: из-за них не стоит терять записи.
    // pos считает все тренировки подряд, день пакет берёт остатком от деления: с числом дней его не сравниваем.
    if (!isCount(st.pos, 1e6)) st.pos = 0;
    if (st.changes !== undefined && !isList(st.changes, isText)) delete st.changes;
    if (st.break_note !== undefined && !isText(st.break_note)) delete st.break_note;
    if (st.proposal && !(isObj(st.proposal) && isText(st.proposal.type) && isText(st.proposal.name) && isText(st.proposal.text) && isText(st.proposal.program) && (st.proposal.program === OWN || !!PROGRAM[st.proposal.program]))) st.proposal = null;
    for (const k of ['last', 'not_before']) if (st[k] !== null && !isDay(st[k])) st[k] = null;
    st.banned = st.banned.filter((id) => isText(id) && !!EX[id]);
    st.history = st.history.filter(isText);
  }
  // Снимки для отмены не так важны, как записи: битые просто убираем.
  if (x.undo !== undefined && !(Array.isArray(x.undo) && x.undo.every((u) => isObj(u) && isText(u.id) && isObj(u.state) && Array.isArray(u.state.banned)
    && Array.isArray(u.state.sessions) && u.state.sessions.every(okSession)))) delete x.undo;
  registerOwn(x.own as OwnProgram | null);
  return true;
}
