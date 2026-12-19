import type { MatchFormat } from "@/features/matches/types/match.types";

export type OrganizerMatchStatus =
  | "upcoming"
  | "reception"
  | "in_progress"
  | "completed";

export interface OrganizerMatch {
  id: string;
  title: string;
  titleAr: string | null;
  venue: string;
  pitch: string;
  location: string;
  startsAt: string;
  endsAt: string;
  dateLabel: string;
  time: string;
  endTime: string;
  format: MatchFormat;
  players: number;
  capacity: number;
  status: OrganizerMatchStatus;
}
