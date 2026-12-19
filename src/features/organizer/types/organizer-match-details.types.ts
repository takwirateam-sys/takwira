import type { MatchFormat } from "@/features/matches/types/match.types";

export type PlayerAttendanceStatus = "present" | "absent" | null;

export interface OrganizerMatchPlayer {
  id: string;
  reservationId: string;
  reference: string;
  fullName: string;
  avatarUrl: string | null;
  position: string | null;
  skillLevel: string | null;
  attendanceStatus: PlayerAttendanceStatus;
  attendanceMethod: "qr" | "manual" | null;
}

export interface OrganizerMatchDetails {
  id: string;
  title: string;
  titleAr: string | null;
  venue: string;
  pitch: string;
  location: string;
  address: string;
  startsAt: string;
  endsAt: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  format: MatchFormat;
  capacity: number;
  priceMillimes: number;
  status: string;
  players: OrganizerMatchPlayer[];
  scoreA: number;
  scoreB: number;
  startedAt: string | null;
  finishedAt: string | null;
  pausedAt: string | null;
  resumedAt: string | null;
  elapsedSeconds: number;
  goals: OrganizerMatchGoal[];
}

export interface OrganizerMatchGoal {
  id: string;
  playerId: string;
  playerName: string;
  side: "a" | "b";
  minute: number;
  createdAt: string;
}
