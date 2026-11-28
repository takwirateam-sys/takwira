import { useQuery } from "@tanstack/react-query";

import { getAvailableMatches } from "@/features/matches/services/matches.service";

export const matchesKeys = {
  all: ["matches"] as const,
  available: () => [...matchesKeys.all, "available"] as const,
};

export function useMatches() {
  return useQuery({
    queryKey: matchesKeys.available(),
    queryFn: getAvailableMatches,
    staleTime: 60_000,
  });
}
