import type { Match } from "@/features/matches/types/match.types";
import i18n from "@/i18n";
import { localizedField } from "@/i18n/localized-field";
import { getGovernorateAndDelegationLabel } from "@/constants/tunisia-regions";
import { supabase } from "@/libs/supabase";

const MATCH_LIMIT = 4;

const MATCH_SELECT = `
  id,
  title_fr,
  title_ar,
  starts_at,
  ends_at,
  format,
  capacity,
  price_millimes,
  status,
  pitches!matches_pitch_id_fkey (
    name_fr,
    name_ar,
    venues!pitches_venue_id_fkey (
      name_fr,
      name_ar,
      governorate_code,
      delegation_code
    )
  ),
  organizer:profiles!matches_organizer_id_fkey (
    full_name
  )
`;

function mapMatch(data: any, players: number, language: string, isReserved = false): Match {
  const start = new Date(data.starts_at);
  const end = new Date(data.ends_at);

  const duration = Math.round((end.getTime() - start.getTime()) / 60_000);

  const isFull = players >= data.capacity;

  return {
    id: data.id,
    title_fr: data.title_fr,
    title_ar: data.title_ar ?? "",
    venue: localizedField(data.pitches?.venues?.name_fr, data.pitches?.venues?.name_ar, language)
      || localizedField(data.pitches?.name_fr, data.pitches?.name_ar, language)
      || i18n.t("common.notSpecified", { lng: language }),
    location: getGovernorateAndDelegationLabel(
      data.pitches?.venues?.governorate_code,
      data.pitches?.venues?.delegation_code,
      language,
    )
      || i18n.t("common.notSpecified", { lng: language }),
    date: [
      start.getFullYear(),
      String(start.getMonth() + 1).padStart(2, "0"),
      String(start.getDate()).padStart(2, "0"),
    ].join("-"),
    dateLabel: start.toLocaleDateString(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
    }),
    time: start.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }),
    duration: `${duration} min`,
    format: data.format,
    price: data.price_millimes / 1000,
    players,
    capacity: data.capacity,
    organizer: data.organizer?.full_name ?? "",
    status: isFull ? "full" : "available",
    action: isFull ? "waitlist" : "join",
    isReserved,
  };
}

async function getConfirmedPlayers(
  matchIds: string[],
): Promise<Map<string, number>> {
  const counts = new Map<string, number>();

  if (matchIds.length === 0) return counts;

  const { data, error } = await supabase
    .from("reservations")
    .select("match_id")
    .in("match_id", matchIds)
    .eq("status", "confirmed");

  if (error) throw error;

  for (const reservation of data ?? []) {
    const current = counts.get(reservation.match_id) ?? 0;
    counts.set(reservation.match_id, current + 1);
  }

  return counts;
}

async function getUserReservedMatchIds(
  matchIds: string[],
  userId?: string,
): Promise<Set<string>> {
  if (!userId || matchIds.length === 0) {
    return new Set();
  }

  const { data, error } = await supabase
    .from("reservations")
    .select("match_id")
    .eq("player_id", userId)
    .eq("status", "confirmed")
    .in("match_id", matchIds);

  if (error) throw error;

  return new Set((data ?? []).map((reservation) => reservation.match_id));
}

export async function getHomeMatches(userId: string | undefined, language: string): Promise<Match[]> {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("matches")
    .select(MATCH_SELECT)
    .eq("status", "published")
    .gt("starts_at", now)
    .order("starts_at", { ascending: true })
    .limit(MATCH_LIMIT);

  if (error) throw error;

  const matches = data ?? [];
  const matchIds = matches.map((match) => match.id);

  const [counts, reservedMatchIds] = await Promise.all([
    getConfirmedPlayers(matchIds),
    getUserReservedMatchIds(matchIds, userId),
  ]);

  return matches.map((match) =>
    mapMatch(match, counts.get(match.id) ?? 0, language, reservedMatchIds.has(match.id)),
  );
}

export async function getUpcomingMatch(userId: string, language: string): Promise<Match | null> {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("reservations")
    .select(
      `
      match:matches!reservations_match_id_fkey (
        ${MATCH_SELECT}
      )
    `,
    )
    .eq("player_id", userId)
    .eq("status", "confirmed")
    .eq("matches.status", "published")
    .gt("matches.starts_at", now)
    .order("starts_at", {
      ascending: true,
      referencedTable: "matches",
    })
    .limit(1)
    .maybeSingle();

  if (error) throw error;

  const match = data?.match as any;

  if (!match) return null;

  const counts = await getConfirmedPlayers([match.id]);

  return mapMatch(match, counts.get(match.id) ?? 0, language, true);
}
