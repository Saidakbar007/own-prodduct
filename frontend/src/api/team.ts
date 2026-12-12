import { api } from "./client";

export interface TeamMember {
  uid: number;
  is_me: boolean;
  nick: string;
  day_number: number;
  checked_in_today: boolean;
  streak: number;
  reactions_today: number;
}

export interface TeamOut {
  has_season: boolean;
  members?: TeamMember[];
  gathering?: boolean;
  team_size?: number;
  max_squad_size?: number;
  anonymous?: boolean;
}

export function getTeam() {
  return api.get<TeamOut>("/team");
}

export function postTeamReact(toUid: number) {
  return api.post<{ ok: boolean }>("/team/react", { to_uid: toUid });
}

export function postTeamLeave() {
  return api.post<{ ok: boolean }>("/team/leave");
}

export function postTeamAnonymous(anonymous: boolean) {
  return api.post<{ ok: boolean }>("/team/anonymous", { anonymous });
}
