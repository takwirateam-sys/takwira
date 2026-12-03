import { supabase } from "@/libs/supabase";

export interface Reservation {
  id: string;
  match_id: string;
  player_id: string;
  status: "confirmed" | "cancelled" | "waitlisted";
  reference: string;
  price_millimes: number;
  created_at: string;
  updated_at: string;
}

export async function getConfirmedReservation(
  matchId: string,
  userId: string,
): Promise<Reservation | null> {
  const { data, error } = await supabase
    .from("reservations")
    .select(
      "id, match_id, player_id, status, reference, price_millimes, created_at, updated_at",
    )
    .eq("match_id", matchId)
    .eq("player_id", userId)
    .eq("status", "confirmed")
    .maybeSingle();

  if (error) throw error;

  return data;
}

export async function createMatchReservation(
  matchId: string,
): Promise<Reservation> {
  const { data, error } = await supabase.rpc("create_match_reservation", {
    p_match_id: matchId,
  });

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("Reservation creation failed");
  }

  return data as Reservation;
}
export async function cancelMatchReservation(
  reservationId: string,
): Promise<Reservation> {
  const { data, error } = await supabase.rpc("cancel_match_reservation", {
    p_reservation_id: reservationId,
  });

  if (error) throw error;

  if (!data) {
    throw new Error("Reservation cancellation failed");
  }

  return data as Reservation;
}

export async function getMyMatchReservation(
  matchId: string,
  userId: string,
): Promise<Reservation | null> {
  const { data, error } = await supabase
    .from("reservations")
    .select(
      "id, match_id, player_id, status, reference, price_millimes, created_at, updated_at",
    )
    .eq("match_id", matchId)
    .eq("player_id", userId)
    .in("status", ["confirmed", "waitlisted"])
    .maybeSingle();

  if (error) throw error;

  return data;
}
