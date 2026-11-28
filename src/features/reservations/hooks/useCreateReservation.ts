import { useMutation, useQueryClient } from "@tanstack/react-query";

import { reservationKeys } from "@/features/reservations/hooks/useConfirmedReservation";
import { createMatchReservation } from "@/features/reservations/services/reservations.service";

export function useCreateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMatchReservation,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["home", "matches"] }),
        queryClient.invalidateQueries({ queryKey: reservationKeys.all }),
      ]);
    },
  });
}
