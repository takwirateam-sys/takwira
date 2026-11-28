import { useQuery } from "@tanstack/react-query";

import { getHomeMatches } from "@/features/home/services/home.service";

export const homeMatchesKeys = {
  all: ["home", "matches"] as const,
};

export function useHomeMatches() {
  return useQuery({
    queryKey: homeMatchesKeys.all,
    queryFn: getHomeMatches,
    staleTime: 60_000,
  });
}
