import { useMutation, useQueryClient } from "@tanstack/react-query";

import { homeMatchesKeys } from "@/features/home/hooks/useHomeMatches";
import { matchDetailsKeys } from "@/features/matches/hooks/useMatchDetails";
import { matchesKeys } from "@/features/matches/hooks/useMatches";
import { reservationKeys } from "@/features/reservations/hooks/useConfirmedReservation";
import { createMatchReservation } from "@/features/reservations/services/reservations.service";

export function useCreateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMatchReservation,
    onSuccess: async (_reservation, matchId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: homeMatchesKeys.all }),
        queryClient.invalidateQueries({ queryKey: matchesKeys.all }),
        queryClient.invalidateQueries({
          queryKey: matchDetailsKeys.detail(matchId),
          exact: true,
        }),
        queryClient.invalidateQueries({ queryKey: reservationKeys.all }),
      ]);
    },
  });
}
