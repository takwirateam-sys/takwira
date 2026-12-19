import { supabase } from "@/libs/supabase";

export interface WaitlistPosition {
  queue_position: number;
  queue_total: number;
}

export async function getMyWaitlistPosition(
  matchId: string,
): Promise<WaitlistPosition | null> {
  const { data, error } = await supabase.rpc("get_my_waitlist_position", {
    p_match_id: matchId,
  });

  if (error) throw error;

  const position = Array.isArray(data) ? data[0] : data;

  if (
    !position ||
    typeof position.queue_position !== "number" ||
    typeof position.queue_total !== "number"
  ) {
    return null;
  }

  return position as WaitlistPosition;
}
