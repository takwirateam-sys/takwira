import { useMutation, useQueryClient } from "@tanstack/react-query";

import { organizerMatchDetailsKeys } from "@/features/organizer/hooks/useOrganizerMatchDetails";
import {
    addMatchGoal,
    deleteMatchGoal,
    finishMatch,
    pauseMatch,
    resumeMatch,
    startMatch,
    type MatchSide,
} from "@/features/organizer/services/organizer-match-live.service";

export function useOrganizerMatchLive(matchId: string, organizerId: string) {
  const queryClient = useQueryClient();

  const refreshMatch = () =>
    queryClient.invalidateQueries({
      queryKey: organizerMatchDetailsKeys.detail(matchId, organizerId),
    });

  const start = useMutation({
    mutationFn: () => startMatch(matchId),
    onSuccess: refreshMatch,
  });

  const addGoal = useMutation({
    mutationFn: (params: {
      playerId: string;
      side: MatchSide;
      minute: number;
    }) =>
      addMatchGoal({
        matchId,
        ...params,
      }),
    onSuccess: refreshMatch,
  });

  const deleteGoal = useMutation({
    mutationFn: (goalId: string) => deleteMatchGoal(goalId),
    onSuccess: refreshMatch,
  });

  const finish = useMutation({
    mutationFn: () => finishMatch(matchId),
    onSuccess: refreshMatch,
  });

  const pause = useMutation({
    mutationFn: () => pauseMatch(matchId),
    onSuccess: refreshMatch,
  });

  const resume = useMutation({
    mutationFn: () => resumeMatch(matchId),
    onSuccess: refreshMatch,
  });

  return {
    start,
    addGoal,
    deleteGoal,
    finish,
    pause,
    resume,
  };
}
