import { useMutation, useQueryClient } from "@tanstack/react-query";

import { cancelMatchReservation } from "@/features/reservations/services/reservations.service";

export function useCancelReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelMatchReservation,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["reservations"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["matches"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["home", "matches"],
        }),
      ]);
    },
  });
}
