import { api } from "./client";

export interface FocusOut {
  available: boolean;
  season_id?: number;
  block_minutes?: number[];
  metric_unit?: string;
  is_breathing?: boolean;
}

export function getFocus() {
  return api.get<FocusOut>("/focus");
}

export interface FocusCompleteOut {
  ok: boolean;
  mascot_phrase: string;
}

export function postFocusComplete(minutes: number, minimal = false) {
  return api.post<FocusCompleteOut>("/focus/complete", { minutes, minimal });
}
