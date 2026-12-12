import { api } from "./client";

export interface WeekBlock {
  id: number;
  start_time: string;
  end_time: string;
  kind: string;
  title: string;
  status: string;
  moved_by_user: boolean;
}

export interface WeekDay {
  date: string;
  is_today: boolean;
  blocks: WeekBlock[];
}

export interface WeekOut {
  days: WeekDay[];
  categories: string[];
}

export function getWeek() {
  return api.get<WeekOut>("/week");
}

export function moveBlock(id: number, startTime: string, endTime: string) {
  return api.post<WeekBlock>(`/week/blocks/${id}/move`, { start_time: startTime, end_time: endTime });
}

export function addCommitment(body: {
  title: string;
  category: string;
  weekdays: number[];
  start_time: string;
  end_time: string;
}) {
  return api.post<{ ok: boolean }>("/week/commitments", body);
}

export function addTask(body: {
  title: string;
  task_date: string;
  urgent?: boolean;
  important?: boolean;
  duration_min?: number;
  start_time?: string;
}) {
  return api.post<{ priority: string }>("/week/tasks", body);
}
