import type { Match } from "./match.types";

export interface MatchParticipant {
  id: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface MatchInstruction {
  id: string;
  titleKey: string;
  descriptionKey: string;
  icon: "football-outline" | "shirt-outline" | "time-outline";
}

export interface MatchDetails extends Match {
  title: string;
  pitchName: string;
  address: string;
  startTime: string;
  endTime: string;
  isHomologated: boolean;
  participants: MatchParticipant[];
  paymentMethod: "on_site" | "online";
  instructions: MatchInstruction[];
}
