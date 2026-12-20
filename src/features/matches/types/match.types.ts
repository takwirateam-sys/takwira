export type MatchStatus = "available" | "full";

export type MatchFormat = "5v5" | "6v6" | "7v7" | "8v8";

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
  format: MatchFormat;
  price: number;
  players: number;
  capacity: number;
  organizer: string;
  status: MatchStatus;
  action?: "join" | "waitlist";
  isReserved?: boolean;
  waitlistCapacity: number;
  waitlistedPlayers: number;
  reservationStatus?: "confirmed" | "waitlisted";
  waitlistPosition?: number;
  waitlistTotal?: number;
  googleMapsUrl?: string | null;
}
