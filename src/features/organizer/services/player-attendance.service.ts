import { supabase } from "@/libs/supabase";

export type AttendanceStatus = "present" | "absent";

export async function setMatchPlayerAttendance(
  matchId: string,
  playerId: string,
  attendanceStatus: AttendanceStatus,
): Promise<void> {
  const { error } = await supabase.rpc("set_match_player_attendance", {
    p_match_id: matchId,
    p_player_id: playerId,
    p_attendance_status: attendanceStatus,
  });

  if (error) throw error;
}
