import { api } from "./client";
import type { RoadmapStep } from "./goals";

export interface SphereOut {
  id: string;
  name: string;
  color: string;
  level: number | null;
  live: boolean;
  has_active_season: boolean;
  season_id?: number;
  template_id?: string;
  roadmap?: { sphere_id: string; steps: RoadmapStep[]; current_number: number; total: number } | null;
  guide?: { steps: string[]; mistakes: string[]; first_week_example: string } | null;
}

export function getSphere(sphereId: string) {
  return api.get<SphereOut>(`/sphere/${sphereId}`);
}
