import { getGovernorateAndDelegationLabel } from "@/constants/tunisia-regions";
import type { Match } from "@/features/matches/types/match.types";
import i18n from "@/i18n";
import { localizedField } from "@/i18n/localized-field";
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
  waitlist_capacity,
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
  )
`;

interface MatchReservationCountRow {
  match_id: string;
  confirmed_count: number;
  waitlisted_count: number;
}

interface MatchOrganizerRow {
  match_id: string;
  organizer_name: string;
}

interface MatchReservationCounts {
  confirmed: number;
  waitlisted: number;
}

async function getMatchReservationCounts(
  matchIds: string[],
): Promise<Map<string, MatchReservationCounts>> {
  const counts = new Map<string, MatchReservationCounts>();

  if (matchIds.length === 0) return counts;

  const { data, error } = await supabase.rpc("get_match_reservation_counts", {
    p_match_ids: matchIds,
  });

  if (error) throw error;

  for (const row of (data ?? []) as MatchReservationCountRow[]) {
    counts.set(row.match_id, {
      confirmed: row.confirmed_count,
      waitlisted: row.waitlisted_count,
    });
  }

  return counts;
}

async function getMatchOrganizers(
  matchIds: string[],
): Promise<Map<string, string>> {
  const organizers = new Map<string, string>();

  if (matchIds.length === 0) return organizers;

  const { data, error } = await supabase.rpc("get_match_organizers", {
    p_match_ids: matchIds,
  });

  if (error) throw error;

  for (const row of (data ?? []) as MatchOrganizerRow[]) {
    organizers.set(row.match_id, row.organizer_name ?? "");
  }

  return organizers;
}

async function getUserReservedMatchIds(
  matchIds: string[],
  userId?: string,
): Promise<Map<string, "confirmed" | "waitlisted">> {
  if (!userId || matchIds.length === 0) {
    return new Map();
  }

  const { data, error } = await supabase
    .from("reservations")
    .select("match_id, status")
    .eq("player_id", userId)
    .in("status", ["confirmed", "waitlisted"])
    .in("match_id", matchIds);

  if (error) throw error;

  return new Map((data ?? []).map((reservation) => [reservation.match_id, reservation.status as "confirmed" | "waitlisted"]));
}

function mapMatch(
  data: any,
  players: number,
  waitlistedPlayers: number,
  organizer: string,
  language: string,
  isReserved = false,
): Match {
  const start = new Date(data.starts_at);
  const end = new Date(data.ends_at);

  const duration = Math.round((end.getTime() - start.getTime()) / 60_000);

  const waitlistCapacity = data.waitlist_capacity ?? 0;
  const isFull = players >= data.capacity;
  const isWaitlistFull = waitlistedPlayers >= waitlistCapacity;

  return {
    id: data.id,
    title_fr: data.title_fr,
    title_ar: data.title_ar ?? "",
    venue:
      localizedField(
        data.pitches?.venues?.name_fr,
        data.pitches?.venues?.name_ar,
        language,
      ) ||
      localizedField(data.pitches?.name_fr, data.pitches?.name_ar, language) ||
      i18n.t("common.notSpecified", { lng: language }),
    location:
      getGovernorateAndDelegationLabel(
        data.pitches?.venues?.governorate_code,
        data.pitches?.venues?.delegation_code,
        language,
      ) || i18n.t("common.notSpecified", { lng: language }),
    governorateId: data.pitches?.venues?.governorate_code ?? null,
    delegationId: data.pitches?.venues?.delegation_code ?? null,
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
    waitlistCapacity,
    waitlistedPlayers,
    organizer,
    status: isFull ? "full" : "available",
    action: !isFull ? "join" : !isWaitlistFull ? "waitlist" : undefined,
    isReserved,
  };
}

export async function getHomeMatches(
  userId: string | undefined,
  language: string,
): Promise<Match[]> {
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

  const [counts, organizers, reservedMatchIds] = await Promise.all([
    getMatchReservationCounts(matchIds),
    getMatchOrganizers(matchIds),
    getUserReservedMatchIds(matchIds, userId),
  ]);

  return matches.map((match) => {
    const matchCounts = counts.get(match.id);

    const mapped = mapMatch(
      match,
      matchCounts?.confirmed ?? 0,
      matchCounts?.waitlisted ?? 0,
      organizers.get(match.id) ?? "",
      language,
      reservedMatchIds.has(match.id),
    );
    mapped.reservationStatus = reservedMatchIds.get(match.id);
    return mapped;
  });
}

export async function getUpcomingMatch(
  userId: string,
  language: string,
): Promise<Match | null> {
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

  const [counts, organizers] = await Promise.all([
    getMatchReservationCounts([match.id]),
    getMatchOrganizers([match.id]),
  ]);

  const matchCounts = counts.get(match.id);

  return mapMatch(
    match,
    matchCounts?.confirmed ?? 0,
    matchCounts?.waitlisted ?? 0,
    organizers.get(match.id) ?? "",
    language,
    true,
  );
}
