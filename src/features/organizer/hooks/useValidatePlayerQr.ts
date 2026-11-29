import { useMutation } from "@tanstack/react-query";

import { validatePlayerQr } from "@/features/organizer/services/validate-player-qr.service";

export function useValidatePlayerQr() {
  return useMutation({
    mutationFn: ({
      matchId,
      playerId,
    }: {
      matchId: string;
      playerId: string;
    }) => validatePlayerQr(matchId, playerId),
  });
}
