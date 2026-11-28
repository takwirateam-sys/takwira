import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createMatchReservation } from "@/features/reservations/services/reservations.service";
import { reservationKeys } from "@/features/reservations/hooks/useConfirmedReservation";

export function useCreateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMatchReservation,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["matches"] }),
        queryClient.invalidateQueries({ queryKey: reservationKeys.all }),
      ]);
    },
  });
}
