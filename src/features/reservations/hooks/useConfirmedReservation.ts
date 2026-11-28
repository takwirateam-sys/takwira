import { useQuery } from "@tanstack/react-query";

import { getConfirmedReservation } from "@/features/reservations/services/reservations.service";

export const reservationKeys = {
  all: ["reservations"] as const,
  confirmed: (matchId: string, userId: string) =>
    [...reservationKeys.all, "confirmed", matchId, userId] as const,
};

export function useConfirmedReservation(matchId: string, userId?: string) {
  return useQuery({
    queryKey: reservationKeys.confirmed(matchId, userId ?? "anonymous"),
    queryFn: () => getConfirmedReservation(matchId, userId!),
    enabled: Boolean(matchId && userId),
  });
}
