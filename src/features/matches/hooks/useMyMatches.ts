import { useQuery } from "@tanstack/react-query";

import { getMyMatches } from "@/features/matches/services/matches.service";

export const myMatchesKeys = {
  detail: (userId: string) => ["matches", "mine", userId] as const,
};

export function useMyMatches(userId?: string) {
  return useQuery({
    queryKey: myMatchesKeys.detail(userId ?? "anonymous"),
    queryFn: () => getMyMatches(userId!),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}
