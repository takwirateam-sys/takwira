import { useQuery } from "@tanstack/react-query";

import { getOrganizerMatchDetails } from "@/features/organizer/services/organizer-match-details.service";

export const organizerMatchDetailsKeys = {
  all: ["organizer", "match-details"] as const,

  detail: (matchId: string, organizerId: string) =>
    [...organizerMatchDetailsKeys.all, matchId, organizerId] as const,
};

export function useOrganizerMatchDetails(
  matchId?: string,
  organizerId?: string,
) {
  return useQuery({
    queryKey: organizerMatchDetailsKeys.detail(
      matchId ?? "",
      organizerId ?? "",
    ),
    queryFn: () => getOrganizerMatchDetails(matchId!, organizerId!),
    enabled: Boolean(matchId && organizerId),
    staleTime: 30_000,
  });
}
