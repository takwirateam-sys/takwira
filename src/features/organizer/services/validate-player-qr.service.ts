import { supabase } from "@/libs/supabase";

export interface PlayerQrValidation {
  isValid: boolean;
  playerName: string | null;
}

export async function validatePlayerQr(
  matchId: string,
  playerId: string,
): Promise<PlayerQrValidation> {
  const { data, error } = await supabase.rpc("validate_match_player_qr", {
    p_match_id: matchId,
    p_player_id: playerId,
  });

  if (error) throw error;

  const result = Array.isArray(data) ? data[0] : data;

  if (!result) {
    throw new Error("Validation response is empty");
  }

  return {
    isValid: result.is_valid,
    playerName: result.player_name,
  };
}
