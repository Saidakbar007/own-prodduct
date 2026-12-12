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
