import { api } from "./client";

export interface GoodHabitOut {
  id: number;
  title: string;
  today_status: string | null;
  streak: number;
  week_rate: number;
}

export interface BadHabitOut {
  id: number;
  title: string;
  avg_per_day: number | null;
  common_trigger: string | null;
  clean_days: number;
  clean_hours: number;
}

export interface HabitsOut {
  good: GoodHabitOut[];
  bad: BadHabitOut[];
}

export function getHabits() {
  return api.get<HabitsOut>("/habits");
}

export function logHabit(id: number, status: "done" | "minimal") {
  return api.post(`/habits/${id}/log`, { status });
}

export function logBadHabitSlip(id: number, triggerId?: string) {
  return api.post(`/habits/bad/${id}/slip`, { trigger_id: triggerId ?? null });
}

export function deactivateHabit(id: number) {
  return api.post(`/habits/${id}/deactivate`);
}

export function deactivateBadHabit(id: number) {
  return api.post(`/habits/bad/${id}/deactivate`);
}

export interface HabitCatalogItem {
  id: string;
  title: string;
  spheres: string[];
  duration_min: number;
  time_pref: "morning" | "day" | "evening" | "exact";
  minimal: string;
}

export function getHabitCatalog() {
  return api.get<{ by_sphere: Record<string, HabitCatalogItem[]> }>("/habits/catalog");
}

export function addHabit(body: { catalog_id?: string; custom_title?: string; days?: number[] }) {
  return api.post<{ id: number }>("/habits", body);
}

export interface Trigger {
  id: string;
  label: string;
}

export interface BadHabitCatalogItem {
  id: string;
  title: string;
  unit: "times" | "minutes";
  triggers: string[];
  replacement_id: string | null;
}

export function getBadHabitCatalog() {
  return api.get<{ triggers: Trigger[]; catalog: BadHabitCatalogItem[] }>("/habits/bad/catalog");
}

export function addBadHabit(body: { catalog_id?: string; custom_title?: string; triggers?: string[]; baseline_per_day?: number }) {
  return api.post<{ id: number }>("/habits/bad", body);
}
