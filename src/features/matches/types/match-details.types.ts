import type { Match } from "./match.types";

export interface MatchParticipant {
  id: string;
  displayName: string;
}

export interface MatchInstruction {
  id: string;
  titleKey: string;
  descriptionKey: string;
  icon: "football-outline" | "shirt-outline" | "time-outline";
}

export interface MatchDetails extends Match {
  pitchName: string;
  address: string;
  startTime: string;
  endTime: string;
  isHomologated: boolean;
  rating: number;
  participants: MatchParticipant[];
  paymentMethod: "on_site" | "online";
  instructions: MatchInstruction[];
}
