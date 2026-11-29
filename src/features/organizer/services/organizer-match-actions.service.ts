import { supabase } from "@/libs/supabase";

export async function startMatch(matchId: string): Promise<void> {
  const { error } = await supabase.rpc("start_match", {
    p_match_id: matchId,
  });

  if (error) throw error;
}

export async function addMatchGoal(params: {
  matchId: string;
  playerId: string;
  side: "a" | "b";
  minute: number;
}): Promise<string> {
  const { data, error } = await supabase.rpc("add_match_goal", {
    p_match_id: params.matchId,
    p_player_id: params.playerId,
    p_side: params.side,
    p_minute: params.minute,
  });

  if (error) throw error;
  return data;
}

export async function deleteMatchGoal(goalId: string): Promise<void> {
  const { error } = await supabase.rpc("delete_match_goal", {
    p_goal_id: goalId,
  });

  if (error) throw error;
}

export async function finishMatch(matchId: string): Promise<void> {
  const { error } = await supabase.rpc("finish_match", {
    p_match_id: matchId,
  });

  if (error) throw error;
}
