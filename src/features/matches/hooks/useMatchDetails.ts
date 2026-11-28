import { useQuery } from "@tanstack/react-query";

import { getMatchDetails } from "@/features/matches/services/matches.service";

export const matchDetailsKeys = {
  detail: (matchId: string) => ["matches", "detail", matchId] as const,
};

export function useMatchDetails(matchId: string) {
  return useQuery({
    queryKey: matchDetailsKeys.detail(matchId),
    queryFn: () => getMatchDetails(matchId),
    enabled: Boolean(matchId),
    staleTime: 60_000,
  });
}
