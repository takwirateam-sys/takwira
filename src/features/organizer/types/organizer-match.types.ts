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
  city: string;
  startsAt: string;
  endsAt: string;
  dateLabel: string;
  time: string;
  endTime: string;
  format: string;
  players: number;
  capacity: number;
  status: OrganizerMatchStatus;
}
