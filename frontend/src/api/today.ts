import { api } from "./client";

export interface SeasonOut {
  id: number;
  template_id: string;
  sphere_id: string | null;
  status: string;
  day_number: number;
  length_days: number;
  day_status: string;
  day_kind: string;
  percent: number;
  forecast: number;
  metric_kind: string;
  checkins_today: number;
}

export interface CheckinOut {
  energy: number; // 1..5
  stress: number; // 1..5
  mood: number; // 1..5
}

export interface ScheduleBlockOut {
  start_time: string;
  end_time: string;
  kind: string;
  title: string;
  status: string;
}

export interface TodayOut {
  onboarding_required: boolean;
  date?: string;
  season?: SeasonOut | null;
  checkin?: CheckinOut | null;
  in_recovery?: boolean;
  offer_recovery?: boolean;
  schedule?: ScheduleBlockOut[];
  sphere_tree?: unknown;
  radar_chart?: unknown;
  week_bars?: unknown;
  ring_circumference?: number;
}

export function getToday() {
  return api.get<TodayOut>("/today");
}

export function postCheckin(energy: number, stress: number, mood: number) {
  return api.post<CheckinOut>("/checkin", { energy, stress, mood });
}
