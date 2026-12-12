import { api } from "./client";

export interface MethodCurrentOut {
  available: boolean;
  method_id?: string;
  name?: string;
  source?: string;
  habit_id?: number;
  habit_title?: string;
  minimal_version?: string;
}

export function getMethodCurrent() {
  return api.get<MethodCurrentOut>("/method/current");
}
