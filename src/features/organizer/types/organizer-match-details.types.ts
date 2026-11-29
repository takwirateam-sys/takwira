export interface OrganizerMatchPlayer {
  id: string;
  reservationId: string;
  reference: string;
  fullName: string;
  avatarUrl: string | null;
  position: string | null;
  skillLevel: string | null;
}

export interface OrganizerMatchDetails {
  id: string;
  title: string;
  titleAr: string | null;
  venue: string;
  pitch: string;
  city: string;
  address: string;
  startsAt: string;
  endsAt: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  format: string;
  capacity: number;
  priceMillimes: number;
  status: string;
  players: OrganizerMatchPlayer[];
}
