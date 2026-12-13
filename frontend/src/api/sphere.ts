import { api } from "./client";
import type { RoadmapStep } from "./goals";

export interface SpherePageStage {
  n: number;
  title: string;
  criterion: string;
}

export interface SpherePageTodayTask {
  title: string;
  detail: string;
}

export interface SpherePageOutlookItem {
  period: number;
  value: string;
}

export interface SpherePageOutlook {
  kind: "measurable" | "observable";
  items: SpherePageOutlookItem[];
  note: string;
}

export interface SpherePageSource {
  title: string;
  year: number | null;
  url: string;
}

export interface SpherePageWhy {
  text: string;
}

export interface SpherePage {
  id: string;
  name: string;
  level_rule: string;
  stages: SpherePageStage[];
  today_task: SpherePageTodayTask;
  how_to: string[];
  mistakes: string[];
  outlook: SpherePageOutlook;
  why: SpherePageWhy;
  sources: SpherePageSource[];
}

export interface SphereOut {
  id: string;
  name: string;
  color: string;
  level: number | null;
  live: boolean;
  has_active_season: boolean;
  season_id?: number | null;
  template_id?: string | null;
  roadmap?: { sphere_id: string; steps: RoadmapStep[]; current_number: number; total: number } | null;
  guide?: { steps: string[]; mistakes: string[]; first_week_example: string } | null;
  page: SpherePage | null;
}

export function getSphere(sphereId: string) {
  return api.get<SphereOut>(`/sphere/${sphereId}`);
}
