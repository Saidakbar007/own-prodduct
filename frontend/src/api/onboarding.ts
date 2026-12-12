import { api } from "./client";

export interface OptionLabel {
  id?: string;
  index?: number;
  label: string;
}

export function getPhilosophy(lang: string) {
  return api.get<{ redirect: string | null }>(`/onboarding/philosophy?lang=${lang}`);
}

export interface SphereOut {
  id: string;
  name: string;
  color: string;
}

export function getSpheres(lang: string) {
  return api.get<{ spheres: SphereOut[]; selected: string[]; min: number; max: number }>(`/onboarding/spheres?lang=${lang}`);
}

export function postSpheres(sphereIds: string[]) {
  return api.post<{ next: string }>("/onboarding/spheres", { sphere_ids: sphereIds });
}

export function getSphereLevel(lang: string) {
  return api.get<
    | { done: true; next: string }
    | { done: false; sphere: { id: string; name: string }; prompt: string; options: { index: number; label: string }[]; step: number; total: number }
  >(`/onboarding/sphere-level?lang=${lang}`);
}

export function postSphereLevel(optionIndex: number | null) {
  return api.post<{ next: string }>("/onboarding/sphere-level", { option_index: optionIndex });
}

export interface GoalTile {
  id: string;
  title: string;
  sphere: string;
  lengths: number[];
}

export function getGoals(lang: string) {
  return api.get<{ tiles: GoalTile[] }>(`/onboarding/goal?lang=${lang}`);
}

export function postGoal(templateId: string) {
  return api.post<{ next: string }>("/onboarding/goal", { template_id: templateId });
}

export function postGoalSkip() {
  return api.post<{ next: string }>("/onboarding/goal/skip");
}

export function getHealth() {
  return api.get<{ redirect: string | null }>("/onboarding/health");
}

export interface HealthIn {
  height_cm: number;
  weight_kg: number;
  birth_year: number;
  has_medical_diagnosis?: boolean;
  is_pregnant?: boolean;
  disordered_eating_signal?: boolean;
}

export function postHealth(body: HealthIn) {
  return api.post<{ blocked: string | null; next?: string }>("/onboarding/health", body);
}

export interface TemplateOut {
  id: string;
  title: string;
  lengths: number[];
  target_default: number;
  baseline_prompt: string;
  baseline_min: number;
  baseline_max: number;
  days_per_week: number;
  minutes_per_day: [number, number];
}

export function getBaseline(lang: string) {
  return api.get<{ redirect: string | null; template?: TemplateOut }>(`/onboarding/baseline?lang=${lang}`);
}

export function postBaseline(value: number) {
  return api.post<{ error: string | null; next?: string }>("/onboarding/baseline", { value });
}

export function getSchedule(lang: string) {
  return api.get<{ redirect: string | null; template?: TemplateOut }>(`/onboarding/schedule?lang=${lang}`);
}

export function postSchedule(lengthDays: number) {
  return api.post<{ next: string }>("/onboarding/schedule", { length_days: lengthDays });
}

export function getMode() {
  return api.get<{ wake_options: string[]; sleep_options: string[]; wake_selected: string; sleep_selected: string }>(
    "/onboarding/mode",
  );
}

export function postMode(wakeTime: string, sleepTime: string) {
  return api.post<{ next: string }>("/onboarding/mode", { wake_time: wakeTime, sleep_time: sleepTime });
}

export interface CommitmentRow {
  title: string;
  category: string;
  weekdays: number[];
  start_time: string;
  end_time: string;
}

export function getCommitments(lang: string) {
  return api.get<{ categories: { id: string; label: string }[]; commitments: CommitmentRow[] }>(`/onboarding/commitments?lang=${lang}`);
}

export function postCommitmentAdd(row: CommitmentRow) {
  return api.post<{ commitments: CommitmentRow[] }>("/onboarding/commitments", row);
}

export function postCommitmentRemove(index: number) {
  return api.post<{ commitments: CommitmentRow[] }>(`/onboarding/commitments/remove?index=${index}`);
}

export function postCommitmentsDone(commuteMinutes: number) {
  return api.post<{ next: string }>("/onboarding/commitments/done", { commute_minutes: commuteMinutes });
}

export function getDailyMinutes() {
  return api.get<{ options: number[]; selected: number }>("/onboarding/daily-minutes");
}

export function postDailyMinutes(minutes: number) {
  return api.post<{ next: string }>("/onboarding/daily-minutes", { daily_minutes: minutes });
}

export function getChronotype(lang: string) {
  return api.get<{ options: OptionLabel[]; selected: string }>(`/onboarding/chronotype?lang=${lang}`);
}

export function postChronotype(value: string) {
  return api.post<{ next: string }>("/onboarding/chronotype", { chronotype: value });
}

export function getConstraints(lang: string) {
  return api.get<{ options: OptionLabel[]; selected: string[] }>(`/onboarding/constraints?lang=${lang}`);
}

export function postConstraints(values: string[]) {
  return api.post<{ next: string }>("/onboarding/constraints", { constraints: values });
}

export function getWoop(lang: string) {
  return api.get<{ obstacle_options: OptionLabel[]; obstacle: string | null; plan_options: OptionLabel[] }>(
    `/onboarding/woop?lang=${lang}`,
  );
}

export function postWoopObstacle(value: string) {
  return api.post<{ ok: boolean }>("/onboarding/woop/obstacle", { main_obstacle: value });
}

export function postWoop(plan: string | null) {
  return api.post<{ next: string }>("/onboarding/woop", { plan });
}

export interface PotentialCard {
  title: string;
  sphere: string;
  day_30: string | null;
  day_60: string | null;
  day_90: string | null;
}

export function getPotential(lang: string) {
  return api.get<{ cards: PotentialCard[]; next: string }>(`/onboarding/potential?lang=${lang}`);
}

export interface TrailerOut {
  has_goal: boolean;
  sphere_levels: { id: string; name: string; level: number }[];
  commitments: CommitmentRow[];
  wake_time: string | null;
  sleep_time: string | null;
  logged_in: boolean;
  can_start: boolean;
  template?: TemplateOut;
  length_days?: number;
  team_count?: number;
  forecast?: number;
}

export function getTrailer(lang: string) {
  return api.get<TrailerOut>(`/onboarding/trailer?lang=${lang}`);
}

export interface RegisterIn {
  name: string;
  birth_year: number;
  email: string;
  login: string;
  password: string;
  timezone?: string;
}

export function postRegister(body: RegisterIn) {
  return api.post<{ user_id: number; season_id: number | null }>("/onboarding/register", body);
}

export function postStart() {
  return api.post<{ season_id: number }>("/onboarding/start");
}
