import { supabase } from "@/libs/supabase";

export interface PlayerReliability {
  presentCount: number;
  absentCount: number;
  evaluatedMatches: number;
  reliabilityScore: number | null;
}

export async function getMyPlayerReliability(): Promise<PlayerReliability> {
  const { data, error } = await supabase.rpc("get_my_player_reliability");
  if (error) throw new Error(error.message);
  const result = Array.isArray(data) ? data[0] : data;
  return {
    presentCount: Number(result?.present_count ?? 0),
    absentCount: Number(result?.absent_count ?? 0),
    evaluatedMatches: Number(result?.evaluated_matches ?? 0),
    reliabilityScore: result?.reliability_score == null
      ? null
      : Number(result.reliability_score),
  };
}
