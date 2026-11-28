import { useQuery } from "@tanstack/react-query";

import { getUpcomingMatch } from "@/features/home/services/home.service";

export const upcomingMatchKeys = {
  detail: (userId: string) => ["home", "upcoming-match", userId] as const,
};

export function useUpcomingMatch(userId?: string) {
  return useQuery({
    queryKey: upcomingMatchKeys.detail(userId ?? "anonymous"),
    queryFn: () => getUpcomingMatch(userId!),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}
