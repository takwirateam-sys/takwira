import { useQuery } from "@tanstack/react-query";
import { getMyPlayerReliability } from "@/features/profile/services/playerReliabilityService";

export const playerReliabilityKeys = {
  all: ["player-reliability"] as const,
  mine: (userId: string) => [...playerReliabilityKeys.all, userId] as const,
};

export function usePlayerReliability(userId?: string) {
  return useQuery({
    queryKey: playerReliabilityKeys.mine(userId ?? "anonymous"),
    queryFn: getMyPlayerReliability,
    enabled: Boolean(userId),
    staleTime: 60 * 1000,
  });
}
