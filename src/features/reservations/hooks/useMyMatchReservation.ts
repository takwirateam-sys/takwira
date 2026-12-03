import { useQuery } from "@tanstack/react-query";

import { getMyMatchReservation } from "@/features/reservations/services/reservations.service";

export function useMyMatchReservation(matchId: string, userId?: string) {
  return useQuery({
    queryKey: ["reservations", "mine", matchId, userId ?? "anonymous"],
    queryFn: () => getMyMatchReservation(matchId, userId!),
    enabled: Boolean(matchId && userId),
  });
}
