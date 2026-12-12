import { api } from "./client";

export interface WheelSphere {
  id: string;
  name: string;
  color: string;
  level: number | null;
  active: boolean;
  live: boolean;
}

export interface WheelOut {
  spheres: WheelSphere[];
}

export function getWheel() {
  return api.get<WheelOut>("/profile/wheel");
}

export interface MeOut {
  name: string;
  hero_stage: number;
  hero_caption: string;
  wheel: { id: string; name: string; level: number }[];
  commitments_count: number;
  completed_count: number;
  language: "ru" | "uz";
  timezone: string;
  can_change_timezone: boolean;
  timezone_options: { value: string; label: string }[];
}

export function getMe() {
  return api.get<MeOut>("/me");
}

export interface MethodItem {
  id: string;
  name: string;
  trigger: string;
  source: string;
}

export interface SourceItem {
  source: string;
  source_url: string;
  safe_rate: string;
}

export function getMethods() {
  return api.get<{ methods: MethodItem[]; sources: SourceItem[] }>("/methods");
}

export function getHelp() {
  return api.get<{ helpline_uz: string | null }>("/help");
}

export function postSettings(language: "ru" | "uz", timezone: string) {
  return api.post<{ ok: boolean; timezone_changed: boolean }>("/profile/settings", { language, timezone });
}

export function postLanguage(language: "ru" | "uz") {
  return api.post<{ ok: boolean }>("/profile/language", { language });
}

export function postDeletePhotos() {
  return api.post<{ ok: boolean }>("/profile/delete-photos");
}

export function postDeleteAccount(password: string, confirm: boolean) {
  return api.post<{ ok: boolean }>("/profile/delete-account", { password, confirm });
}
