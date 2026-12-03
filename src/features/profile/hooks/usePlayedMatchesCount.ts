import { getMyPlayedMatchesCount } from "@/features/profile/services/profileService";
import { useQuery } from "@tanstack/react-query";

export function usePlayedMatchesCount(userId?: string) {
  return useQuery({
    queryKey: ["profile", "played-matches-count", userId ?? "anonymous"],
    queryFn: () => getMyPlayedMatchesCount(userId),
    enabled: Boolean(userId),
    staleTime: 60 * 1000,
  });
}
