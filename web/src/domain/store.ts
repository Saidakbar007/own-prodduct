import { useSyncExternalStore } from 'react';
import { lockProgram, parseBrain, undoWorkout } from './brain';
import { okHurt, okSwap, okToday } from './hurts';
import { okPeak } from './peak';
import { isBaza, programs, registerOwn } from './programs';
import { cleanWorkout, isCount, isDay, isList, isNum, isObj, isText, isTime, okPlan, okProfile } from './shape';
import { parseSpheres } from './spheres/shape';
import type { Look, Practice, State } from './types';

const KEY = 'newlife';

export const EMPTY: State = {
  v: 1,
  look: { color: 'lime', mode: 'auto', figure: 'male' },
  profile: null,
  plan: null,
  workouts: [],
  active: null,
  brain: null,
  practices: [],
  hurts: [],
  peak: null,
  focus: [],
  spheres: null,
  reminders: false,
  cushion: null,
  notes: {},
  body: [],
  backupAt: 0,
  installHintHidden: false,
};

/** Незнакомый цвет или тема не повод терять записи: берём обычные. */
const okLook = (x: Record<string, unknown>): Look => ({
  color: ['lime', 'fire', 'ice'].includes(x.color as string) ? (x.color as Look['color']) : EMPTY.look.color,
  mode: ['dark', 'light', 'auto'].includes(x.mode as string) ? (x.mode as Look['mode']) : EMPTY.look.mode,
  figure: x.figure === 'female' ? 'female' : 'male',
});

/** Проверяет копию перед загрузкой: битый файл не должен сломать приложение. */
export function parseState(text: string): State | null {
  let x: unknown;
  try { x = JSON.parse(text); } catch { return null; }
  if (!isObj(x) || x.v !== 1 || !Array.isArray(x.workouts) || !isObj(x.look)) return null;
  // Берём только известные поля: лишнее из чужого файла в память не кладём.
  const s = { ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).filter((k) => x[k] !== undefined).map((k) => [k, x[k]])), look: okLook(x.look) } as State;
  const workouts = x.workouts.map(cleanWorkout);
  if (workouts.includes(null)) return null;
  s.workouts = workouts as State['workouts'];
  if (s.brain !== null && !parseBrain(s.brain)) return null;
  // Битую запись о больном месте убираем: само место останется в анкете, и план его учтёт.
  s.hurts = Array.isArray(s.hurts) ? s.hurts.filter(okHurt) : [];
  if (s.peak !== null && !(okPeak(s.peak) && s.plan && s.brain?.client.state)) s.peak = null;
  const okPractice = (p: unknown): p is Practice => isObj(p) && isText(p.card) && (p.since === undefined || isTime(p.since)) && isList(p.days, isText, 1e5);
  if (!isList(s.practices, okPractice)) return null;
  if (!isList(s.focus, isText)) return null;
  // Непонятный план сфер убираем, тренировки от этого не страдают.
  s.spheres = parseSpheres(s.spheres);
  if (!isObj(s.notes) || !Object.values(s.notes).every(isText)) return null;
  if (!Array.isArray(s.body) || !s.body.every((b) => isObj(b) && isDay(b.day) && isNum(b.kg))) return null;
  if (!isNum(s.backupAt)) return null;
  s.reminders = s.reminders === true;
  s.installHintHidden = s.installHintHidden === true;
  if (s.cushion !== null && !(isObj(s.cushion) && [s.cushion.goal, s.cushion.have, s.cushion.save, s.cushion.spend ?? 0].every((n) => isNum(n, 1e15)))) return null;
  if (s.active !== null) {
    const workout = isObj(s.active) ? cleanWorkout(s.active.workout) : null;
    if (!workout?.items.length || workout.items.some((i) => !i.sets.length)) return null;
    s.active = { ...s.active, workout };
    if (!isCount(s.active.index) || !workout.items[s.active.index]) s.active = { ...s.active, index: 0, rest: null };
    const r = s.active.rest;
    if (r && !(isTime(r.until) && isNum(r.total) && isCount(r.set) && isCount(r.item) && workout.items[r.item])) s.active = { ...s.active, rest: null };
    if (s.active.hurts && !isList(s.active.hurts, okToday)) s.active = { ...s.active, hurts: [] };
    if (s.active.swaps && !isList(s.active.swaps, okSwap)) s.active = { ...s.active, swaps: [] };
  }
  if (s.profile !== null && !okProfile(s.profile)) return null;
  if (s.plan !== null) {
    if (!s.profile || !okPlan(s.plan)) return null;
    const id = s.plan.programId;
    if (isBaza(id) ? !s.brain?.client.state : !programs.some((q) => q.id === id)) return null;
  }
  return lockProgram(s);
}

function load(): State {
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return EMPTY;
    const s = parseState(text);
    // Нечитаемые данные не затираем, а откладываем: их ещё можно восстановить.
    if (!s) localStorage.setItem(`${KEY}-broken`, text);
    return s ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

let state = load();
let saveFailed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const getState = () => state;

export function setState(patch: Partial<State> | ((s: State) => Partial<State>)): void {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
  emit();
}

/** Убирает ошибочную запись. Если она была до долгого перерыва, отсчёт недель сдвигается вместе с ней. */
export function removeWorkout(id: string): void {
  setState((s) => {
    const w = s.workouts.find((x) => x.id === id);
    if (!w) return {};
    const place = s.workouts.filter((x) => x.runId === w.runId).indexOf(w);
    const shift = s.plan && w.runId === s.plan.runId && place < s.plan.weekBase;
    const back = s.peak?.last?.workout === id ? s.peak.last : null;
    return {
      ...(back && { peak: { ...s.peak!, lifts: back.lifts, tired: back.tired, last: null } }),
      workouts: s.workouts.filter((x) => x.id !== id),
      brain: undoWorkout(s, id),
      plan: s.plan && shift ? { ...s.plan, weekBase: s.plan.weekBase - 1 } : s.plan,
    };
  });
}

/** Записи, которые не открылись. Человек может сохранить их файлом. */
export const broken = (): string | null => { try { return localStorage.getItem(`${KEY}-broken`); } catch { return null; } };
export const dropBroken = (): void => { try { localStorage.removeItem(`${KEY}-broken`); } catch { /* приватный режим */ } };

/** Черновики анкеты и своей программы. */
const DRAFTS = ['newlife-start', 'newlife-own', 'newlife-life'];
export function wipe(): void {
  localStorage.removeItem(KEY);
  dropBroken();
  for (const k of DRAFTS) { localStorage.removeItem(k); sessionStorage.removeItem(k); }
  state = EMPTY;
  registerOwn(null);
  emit();
}

/** Начать начисто, но с историей: ответы, программа и подобранные веса уходят, тренировки остаются. */
export function restart(): void {
  for (const k of DRAFTS) { localStorage.removeItem(k); sessionStorage.removeItem(k); }
  registerOwn(null);
  setState((s) => ({
    profile: null, plan: null, active: null, brain: null, hurts: [], peak: null, focus: [], spheres: null,
    // Номера прежних тренировок в новой базе будут заняты новыми: связь убираем, сами записи целы.
    workouts: s.workouts.map(({ brain: _b, ...w }) => w),
  }));
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useStore = () => useSyncExternalStore(subscribe, getState);
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => saveFailed);

// Вторая открытая вкладка не должна перезаписать свежие подходы старыми.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) { state = load(); emit(); }
  });
}
