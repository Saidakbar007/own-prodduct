import { api } from "./client";

export interface GoalsTile {
  id: string;
  name: string;
  color: string;
  active: boolean;
}

export function getGoalsHub() {
  return api.get<{ tiles: GoalsTile[] }>("/goals");
}

export interface ActiveSeasonCard {
  id: number;
  template_id: string;
  day_number: number;
  length_days: number;
  ring_circumference: number;
  ring_offset: number;
}

export interface CatalogTile {
  id: string;
  title: string;
  lengths: number[];
  meta: { difficulty: string; for_whom: string; outcome: string };
}

export function getGoalsSphere(sphereId: string) {
  return api.get<{ sphere: { id: string; name: string }; active_cards: ActiveSeasonCard[]; catalog: CatalogTile[]; can_start: boolean }>(
    `/goals/${sphereId}`,
  );
}

export interface RoadmapStep {
  title: string;
  days_label: string;
  unlock_label: string | null;
  status: "done" | "here" | "future";
}

export interface LadderOut {
  rungs: { title: string; description?: string }[];
  current_index: number;
  current_number: number;
  total: number;
  is_last: boolean;
}

export interface GoalDetailOut {
  finished: boolean;
  id?: number;
  template_id?: string;
  title?: string;
  status?: string;
  today_number?: number;
  length_days?: number;
  forecast?: number;
  sparkline?: { line: string; area: string; has_data: boolean; last_x?: number; last_y?: number };
  guide?: { steps: string[]; mistakes: string[]; first_week_example: string };
  ladder?: LadderOut | null;
  roadmap?: { sphere_id: string; steps: RoadmapStep[]; current_number: number; total: number } | null;
}

export function getGoalDetail(seasonId: number) {
  return api.get<GoalDetailOut>(`/goal/${seasonId}`);
}

export function postLadderAdvance(seasonId: number) {
  return api.post<{ ok: boolean }>(`/goal/${seasonId}/ladder/advance`);
}

export function postLadderSkip(seasonId: number) {
  return api.post<{ ok: boolean }>(`/goal/${seasonId}/ladder/skip`);
}

export interface MeasureFormOut {
  has_season: boolean;
  season_id?: number;
  metric_prompt?: string;
  metric_kind?: string;
  metric_unit?: string;
  metric_rounding?: number;
  prefill_value?: number | null;
}

export function getMeasure() {
  return api.get<MeasureFormOut>("/measure");
}

export interface MeasureResultOut {
  value: number;
  expected: number;
  plausible: boolean;
  suggested_phase: number;
  current_phase: number;
  mascot_phrase: string;
}

export function postMeasure(value: number, secondaryValue?: number) {
  return api.post<MeasureResultOut>("/measure", { value, secondary_value: secondaryValue ?? null });
}

export function postMeasureAdapt(accept: boolean, phase: number) {
  return api.post<{ ok: boolean; season_id: number | null }>("/measure/adapt", { accept, phase });
}

export interface RevealOut {
  finished: boolean;
  tier?: string;
  mascot_phrase?: string;
  has_video?: boolean;
  hide_before_after?: boolean;
  card_url?: string;
  video_url?: string | null;
}

export function getReveal(seasonId: number) {
  return api.get<RevealOut>(`/season/${seasonId}/reveal`);
}

export function postNextSeason(seasonId: number) {
  return api.post<{ ok: boolean }>(`/season/${seasonId}/next`);
}
