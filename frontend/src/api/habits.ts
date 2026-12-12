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
