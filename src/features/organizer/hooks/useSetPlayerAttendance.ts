import { useMutation, useQueryClient } from "@tanstack/react-query";

import { organizerMatchDetailsKeys } from "@/features/organizer/hooks/useOrganizerMatchDetails";
import {
  setMatchPlayerAttendance,
  type AttendanceStatus,
} from "@/features/organizer/services/player-attendance.service";

export function useSetPlayerAttendance(matchId: string, organizerId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      playerId,
      attendanceStatus,
    }: {
      playerId: string;
      attendanceStatus: AttendanceStatus;
    }) => setMatchPlayerAttendance(matchId, playerId, attendanceStatus),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: organizerMatchDetailsKeys.detail(matchId, organizerId),
      }),
  });
}
