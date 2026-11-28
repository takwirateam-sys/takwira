import { useQuery } from "@tanstack/react-query";

import { getHomeMatches } from "@/features/home/services/home.service";

export const homeMatchesKeys = {
  all: ["home", "matches"] as const,
  list: (userId?: string) =>
    [...homeMatchesKeys.all, userId ?? "anonymous"] as const,
};

export function useHomeMatches(userId?: string) {
  return useQuery({
    queryKey: homeMatchesKeys.list(userId),
    queryFn: () => getHomeMatches(userId),
    staleTime: 60_000,
  });
}
