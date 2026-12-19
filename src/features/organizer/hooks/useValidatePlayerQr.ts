import { useMutation, useQueryClient } from "@tanstack/react-query";

import { organizerMatchDetailsKeys } from "@/features/organizer/hooks/useOrganizerMatchDetails";
import { validatePlayerQr } from "@/features/organizer/services/validate-player-qr.service";

export function useValidatePlayerQr(matchId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (playerId: string) => validatePlayerQr(matchId, playerId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: [...organizerMatchDetailsKeys.all, matchId],
      }),
  });
}
