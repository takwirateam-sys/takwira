import { mockMatches } from "@/features/home/data/mockMatches";
import type { MatchDetails } from "@/features/matches/types/match-details.types";

const defaultInstructions: MatchDetails["instructions"] = [
  {
    id: "equipment",
    titleKey: "matches.details.equipmentTitle",
    descriptionKey: "matches.details.equipmentDescription",
    icon: "football-outline",
  },
  {
    id: "facilities",
    titleKey: "matches.details.facilitiesTitle",
    descriptionKey: "matches.details.facilitiesDescription",
    icon: "shirt-outline",
  },
  {
    id: "arrival",
    titleKey: "matches.details.arrivalTitle",
    descriptionKey: "matches.details.arrivalDescription",
    icon: "time-outline",
  },
];

export const mockMatchDetails: Record<string, MatchDetails> = {
  "1": {
    ...mockMatches[0],
    pitchName: "Terrain A",
    address: "Route de la Marsa, Tunis",
    startTime: "21:30",
    endTime: "23:00",
    isHomologated: true,
    rating: 4.9,
    participants: [
      { id: "player-1", displayName: "Joueur 1" },
      { id: "player-2", displayName: "Joueur 2" },
      { id: "player-3", displayName: "Joueur 3" },
      { id: "player-4", displayName: "Joueur 4" },
    ],
    paymentMethod: "on_site",
    instructions: defaultInstructions,
  },

  "2": {
    ...mockMatches[1],
    pitchName: "Terrain B",
    address: "Berges du Lac 2, Tunis",
    startTime: "19:00",
    endTime: "20:30",
    isHomologated: true,
    rating: 4.7,
    participants: [
      { id: "player-5", displayName: "Joueur 5" },
      { id: "player-6", displayName: "Joueur 6" },
      { id: "player-7", displayName: "Joueur 7" },
    ],
    paymentMethod: "on_site",
    instructions: defaultInstructions,
  },

  "3": {
    ...mockMatches[2],
    pitchName: "Terrain C",
    address: "Cité Olympique, Tunis",
    startTime: "20:30",
    endTime: "22:00",
    isHomologated: true,
    rating: 4.8,
    participants: [
      { id: "player-8", displayName: "Joueur 8" },
      { id: "player-9", displayName: "Joueur 9" },
      { id: "player-10", displayName: "Joueur 10" },
    ],
    paymentMethod: "on_site",
    instructions: defaultInstructions,
  },
};
