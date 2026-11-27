export type PlayerPosition =
  | "goalkeeper"
  | "defender"
  | "midfielder"
  | "attacker";

export type PlayerSkillLevel =
  | "beginner"
  | "intermediate"
  | "advanced"
  | "competitive";

export interface PlayerProfile {
  fullName: string;
  photoUri: string | null;
  position: PlayerPosition;
  skillLevel: PlayerSkillLevel;
}
