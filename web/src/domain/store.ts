import { useSyncExternalStore } from 'react';
import { META } from '../content/exerciseMeta';
import { lockProgram, parseBrain, undoWorkout } from './brain';
import { okHurt } from './hurts';
import { okPeak } from './peak';
import { isBaza, programs, registerOwn } from './programs';
import type { Look, State } from './types';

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
  reminders: false,
  cushion: null,
  notes: {},
  body: [],
  backupAt: 0,
  installHintHidden: false,
};

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

const DAY = /^\d{4}-\d\d-\d\d$/;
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
  const s = { ...EMPTY, ...x, look: okLook(x.look) } as State;
  const knownWorkout = (w: unknown) =>
    isObj(w) && typeof w.endedAt === 'number' && typeof w.runId === 'string' && Array.isArray(w.items) &&
    w.items.every((i) => isObj(i) && META[i.card as string] && isObj(i.rx) && Array.isArray(i.sets) &&
      i.sets.every((q) => isObj(q) && Number.isFinite(q.kg) && Number.isFinite(q.reps)));
  if (!s.workouts.every(knownWorkout)) return null;
  if (s.brain !== null && !parseBrain(s.brain)) return null;
  // Битую запись о больном месте убираем: само место останется в анкете, и план его учтёт.
  s.hurts = Array.isArray(s.hurts) ? s.hurts.filter(okHurt) : [];
  if (s.peak !== null && !(okPeak(s.peak) && s.plan && s.brain?.client.state)) s.peak = null;
  const okPractice = (p: unknown) => isObj(p) && typeof p.card === 'string' && Array.isArray(p.days) && p.days.every((d) => typeof d === 'string');
  if (!Array.isArray(s.practices) || !s.practices.every(okPractice)) return null;
  if (!Array.isArray(s.focus) || !s.focus.every((f) => typeof f === 'string')) return null;
  if (!isObj(s.notes) || !Object.values(s.notes).every((n) => typeof n === 'string')) return null;
  if (!Array.isArray(s.body) || !s.body.every((b) => isObj(b) && typeof b.day === 'string' && DAY.test(b.day) && Number.isFinite(b.kg))) return null;
  if (!Number.isFinite(s.backupAt)) return null;
  if (s.cushion !== null && !(isObj(s.cushion) && [s.cushion.goal, s.cushion.have, s.cushion.save].every(Number.isFinite))) return null;
  if (s.active !== null && !(isObj(s.active) && knownWorkout(s.active.workout) && s.active.workout.items.length > 0)) return null;
  if (s.active && !s.active.workout.items[s.active.index]) s.active = { ...s.active, index: 0, rest: null };
  if (s.active?.rest && !(Number.isFinite(s.active.rest.until) && s.active.workout.items[s.active.rest.item])) s.active = { ...s.active, rest: null };
  if (s.profile !== null && !(isObj(s.profile) && typeof s.profile.age === 'string')) return null;
  if (s.plan !== null) {
    const p = s.plan;
    if (p.shift !== undefined && !Number.isFinite(p.shift)) return null;
    if (!isObj(p) || !Array.isArray(p.days) || !p.days.length || !isObj(p.variants)) return null;
    if (isBaza(p.programId) ? !s.brain?.client.state : !programs.some((q) => q.id === p.programId)) return null;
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
const DRAFTS = ['newlife-start', 'newlife-own'];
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
    profile: null, plan: null, active: null, brain: null, hurts: [], peak: null, focus: [],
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
