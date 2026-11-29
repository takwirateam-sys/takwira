import { supabase } from "@/libs/supabase";

export type MatchSide = "a" | "b";

interface AddMatchGoalParams {
  matchId: string;
  playerId: string;
  side: MatchSide;
  minute: number;
}

export async function startMatch(matchId: string): Promise<void> {
  const { error } = await supabase.rpc("start_match", {
    p_match_id: matchId,
  });

  if (error) throw error;
}

export async function addMatchGoal({
  matchId,
  playerId,
  side,
  minute,
}: AddMatchGoalParams): Promise<string> {
  const { data, error } = await supabase.rpc("add_match_goal", {
    p_match_id: matchId,
    p_player_id: playerId,
    p_side: side,
    p_minute: minute,
  });

  if (error) throw error;
  if (!data) throw new Error("Le but n'a pas été enregistré.");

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

export async function pauseMatch(matchId: string): Promise<void> {
  const { error } = await supabase.rpc("pause_match", {
    p_match_id: matchId,
  });

  if (error) throw error;
}

export async function resumeMatch(matchId: string): Promise<void> {
  const { error } = await supabase.rpc("resume_match", {
    p_match_id: matchId,
  });

  if (error) throw error;
}
