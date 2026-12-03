export type MatchStatus = "available" | "full";

export interface Match {
  id: string;
  title_fr: string;
  title_ar: string;
  venue: string;
  location: string;
  governorateId: string | null;
  delegationId: string | null;
  date: string; // Format ISO : YYYY-MM-DD
  dateLabel: string;
  time: string;
  duration: string;
  format: string;
  price: number;
  players: number;
  capacity: number;
  organizer: string;
  status: MatchStatus;
  action?: "join" | "waitlist";
  isReserved?: boolean;
  waitlistCapacity: number;
  waitlistedPlayers: number;
}
