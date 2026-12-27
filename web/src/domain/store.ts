import { useSyncExternalStore } from 'react';
import { META } from '../content/exerciseMeta';
import { lockProgram, parseBrain } from './brain';
import { isBaza, programs, registerOwn } from './programs';
import type { State } from './types';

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
  focus: [],
  reminders: false,
  cushion: null,
  notes: {},
  body: [],
  backupAt: 0,
  installHintHidden: false,
};

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

/** Проверяет копию перед загрузкой: битый файл не должен сломать приложение. */
export function parseState(text: string): State | null {
  let x: unknown;
  try { x = JSON.parse(text); } catch { return null; }
  if (!isObj(x) || x.v !== 1 || !Array.isArray(x.workouts) || !isObj(x.look)) return null;
  const s = { ...EMPTY, ...x } as State;
  const knownWorkout = (w: unknown) =>
    isObj(w) && typeof w.endedAt === 'number' && typeof w.runId === 'string' && Array.isArray(w.items) &&
    w.items.every((i) => isObj(i) && META[i.card as string] && isObj(i.rx) && Array.isArray(i.sets) &&
      i.sets.every((q) => isObj(q) && Number.isFinite(q.kg) && Number.isFinite(q.reps)));
  if (!s.workouts.every(knownWorkout)) return null;
  if (s.brain !== null && !parseBrain(s.brain)) return null;
  const okPractice = (p: unknown) => isObj(p) && typeof p.card === 'string' && Array.isArray(p.days) && p.days.every((d) => typeof d === 'string');
  if (!Array.isArray(s.practices) || !s.practices.every(okPractice)) return null;
  if (!Array.isArray(s.focus) || !s.focus.every((f) => typeof f === 'string')) return null;
  if (!isObj(s.notes) || !Object.values(s.notes).every((n) => typeof n === 'string')) return null;
  if (!Array.isArray(s.body) || !s.body.every((b) => isObj(b) && typeof b.day === 'string' && Number.isFinite(b.kg))) return null;
  if (!Number.isFinite(s.backupAt)) return null;
  if (s.cushion !== null && !(isObj(s.cushion) && [s.cushion.goal, s.cushion.have, s.cushion.save].every(Number.isFinite))) return null;
  if (s.active !== null && !(isObj(s.active) && knownWorkout(s.active.workout))) return null;
  if (s.profile !== null && !(isObj(s.profile) && typeof s.profile.age === 'string')) return null;
  if (s.plan !== null) {
    const p = s.plan;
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
    return {
      workouts: s.workouts.filter((x) => x.id !== id),
      brain: s.brain && w.brain !== undefined ? { ...s.brain, client: { ...s.brain.client, workouts: s.brain.client.workouts.filter((x) => x.id !== w.brain) } } : s.brain,
      plan: s.plan && shift ? { ...s.plan, weekBase: s.plan.weekBase - 1 } : s.plan,
    };
  });
}

export function wipe(): void {
  localStorage.removeItem(KEY);
  localStorage.removeItem(`${KEY}-broken`);
  state = EMPTY;
  registerOwn(null);
  emit();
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
