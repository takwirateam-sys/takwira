import { useQuery } from "@tanstack/react-query";

import { getMyWaitlistPosition } from "@/features/reservations/services/waitlist.service";

export function useMyWaitlistPosition(
  matchId: string,
  userId?: string,
  enabled = true,
) {
  return useQuery({
    queryKey: ["reservations", "waitlist-position", matchId, userId ?? "anonymous"],
    queryFn: () => getMyWaitlistPosition(matchId),
    enabled: Boolean(matchId && userId && enabled),
    staleTime: 10_000,
    refetchInterval: enabled && userId ? 15_000 : false,
    refetchIntervalInBackground: false,
  });
}
