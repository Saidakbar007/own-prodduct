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

export interface TodayHabitOut {
  id: number;
  title: string;
  today_status: string | null;
  streak: number;
}

export interface TodayBadHabitOut {
  id: number;
  title: string;
  clean_days: number;
  clean_hours: number;
}

export interface DayQuestionOut {
  id: string;
  sphere: string;
  text: string;
  options: string[];
}

export interface TodayOut {
  onboarding_required: boolean;
  date?: string;
  season?: SeasonOut | null;
  checkin?: CheckinOut | null;
  in_recovery?: boolean;
  offer_recovery?: boolean;
  schedule?: ScheduleBlockOut[];
  day_question?: DayQuestionOut | null;
  good_habits?: TodayHabitOut[];
  bad_habits?: TodayBadHabitOut[];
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

export function postRecoveryStart(obstacle?: string) {
  return api.post<{ in_recovery: boolean }>("/today/recovery/start", { obstacle: obstacle ?? null });
}

export function postRecoveryDecline() {
  return api.post<{ declined: boolean }>("/today/recovery/decline");
}

export interface DayActionResult {
  ok: boolean;
  redirect?: "measure";
  mascot_phrase?: string;
}

export function postDayDone() {
  return api.post<DayActionResult>("/today/done");
}

export function postDayMinimal() {
  return api.post<DayActionResult>("/today/minimal");
}

export function postDayRescue() {
  return api.post<DayActionResult>("/today/rescue");
}

export function postDayQuestion(questionId: string, optionIndex: number) {
  return api.post<{ ok: boolean }>("/today/question", { question_id: questionId, option_index: optionIndex });
}
