import type { MatchDetails } from "@/features/matches/types/match-details.types";
import type { Match } from "@/features/matches/types/match.types";
import { getGovernorateAndDelegationLabel } from "@/constants/tunisia-regions";
import i18n from "@/i18n";
import { localizedField } from "@/i18n/localized-field";
import { supabase } from "@/libs/supabase";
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

export interface MyMatches {
  upcoming: Match[];
  history: Match[];
}

function mapMatch(data: any, players: number, language: string): Match {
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

/**
 * Tous les matchs publiés qui n'ont pas encore commencé.
 * Pas de limite de 4 : cette liste alimente l'écran Matchs.
 */
export async function getAvailableMatches(language: string): Promise<Match[]> {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("matches")
    .select(MATCH_SELECT)
    .eq("status", "published")
    .gt("starts_at", now)
    .order("starts_at", { ascending: true });

  if (error) throw error;

  const matches = data ?? [];
  const counts = await getConfirmedPlayers(matches.map((match) => match.id));

  return matches.map((match) => mapMatch(match, counts.get(match.id) ?? 0, language));
}

/**
 * Matchs auxquels le joueur possède une réservation confirmée.
 */
export async function getMyMatches(userId: string, language: string): Promise<MyMatches> {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("reservations")
    .select(
      `
      id,
      match:matches!inner (
        ${MATCH_SELECT}
      )
    `,
    )
    .eq("player_id", userId)
    .eq("status", "confirmed");

  if (error) throw error;

  const reservations = (data ?? [])
    .filter((reservation) => reservation.match)
    .map((reservation) => reservation.match as any);

  const upcomingData = reservations.filter(
    (match) =>
      match.status === "published" &&
      new Date(match.starts_at).getTime() > Date.now(),
  );

  const historyData = reservations.filter(
    (match) => match.status === "completed",
  );

  upcomingData.sort(
    (a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime(),
  );

  historyData.sort(
    (a, b) => new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime(),
  );

  const allMatches = [...upcomingData, ...historyData];

  const counts = await getConfirmedPlayers([
    ...new Set(allMatches.map((match) => match.id)),
  ]);

  return {
    upcoming: upcomingData.map((match) =>
      mapMatch(match, counts.get(match.id) ?? 0, language),
    ),
    history: historyData.map((match) =>
      mapMatch(match, counts.get(match.id) ?? 0, language),
    ),
  };
}

const DEFAULT_MATCH_INSTRUCTIONS: MatchDetails["instructions"] = [
  {
    id: "equipment",
    titleKey: "matches.details.equipmentTitle",
    descriptionKey: "matches.details.equipmentDescription",
    icon: "football-outline",
  },
  {
    id: "facilities",
    titleKey: "matches.details.facilitiesTitle",
    descriptionKey: "matches.details.facilitiesDescription",
    icon: "shirt-outline",
  },
  {
    id: "arrival",
    titleKey: "matches.details.arrivalTitle",
    descriptionKey: "matches.details.arrivalDescription",
    icon: "time-outline",
  },
];

export async function getMatchDetails(
  matchId: string,
  language: string,
): Promise<MatchDetails | null> {
  const { data, error } = await supabase
    .from("matches")
    .select(
      `
      id,
      title_fr,
      title_ar,
      starts_at,
      ends_at,
      format,
      capacity,
      price_millimes,
      status,
      payment_method,
      pitches!matches_pitch_id_fkey (
        name_fr,
        name_ar,
        is_homologated,
        venues!pitches_venue_id_fkey (
          name_fr,
          name_ar,
          address_fr,
          address_ar,
          governorate_code,
          delegation_code
        )
      ),
      organizer:profiles!matches_organizer_id_fkey (
        full_name
      ),
      reservations!reservations_match_id_fkey (
        id,
        status,
        player:profiles!reservations_player_id_fkey (
          id,
          full_name,
          avatar_path
        )
      )
    `,
    )
    .eq("id", matchId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const start = new Date(data.starts_at);
  const end = new Date(data.ends_at);

  const pitch = Array.isArray(data.pitches) ? data.pitches[0] : data.pitches;

  const venue = Array.isArray(pitch?.venues) ? pitch.venues[0] : pitch?.venues;
  const venueName = localizedField(venue?.name_fr, venue?.name_ar, language);
  const pitchName = localizedField(pitch?.name_fr, pitch?.name_ar, language);
  const location = getGovernorateAndDelegationLabel(
    venue?.governorate_code,
    venue?.delegation_code,
    language,
  );
  const address = localizedField(venue?.address_fr, venue?.address_ar, language);
  const unspecified = i18n.t("common.notSpecified", { lng: language });

  const organizer = data.organizer as
    | { full_name: string | null }
    | { full_name: string | null }[]
    | null;

  const confirmedReservations = (data.reservations ?? []).filter(
    (reservation) => reservation.status === "confirmed",
  );

  const participants = confirmedReservations.flatMap((reservation) => {
    const player = Array.isArray(reservation.player)
      ? reservation.player[0]
      : reservation.player;

    if (!player) return [];

    const avatarUrl = player.avatar_path
      ? supabase.storage.from("avatars").getPublicUrl(player.avatar_path).data
          .publicUrl
      : null;

    return [
      {
        id: player.id,
        displayName: player.full_name ?? "Joueur",
        avatarUrl,
      },
    ];
  });

  const players = participants.length;
  const isFull = players >= data.capacity;

  const duration = Math.round((end.getTime() - start.getTime()) / 60_000);

  return {
    id: data.id,
    title: data.title_fr,
    title_fr: data.title_fr,
    title_ar: data.title_ar ?? "",
    venue: venueName || pitchName || unspecified,
    location: location || unspecified,
    address: [location, address].filter(Boolean).join(", "),
    pitchName: pitchName || unspecified,
    date: [
      start.getFullYear(),
      String(start.getMonth() + 1).padStart(2, "0"),
      String(start.getDate()).padStart(2, "0"),
    ].join("-"),
    dateLabel: start.toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
    }),
    time: start.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }),
    startTime: start.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }),
    endTime: end.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }),
    duration: `${duration} min`,
    format: data.format,
    price: data.price_millimes / 1000,
    players,
    capacity: data.capacity,
    organizer:
      (Array.isArray(organizer)
        ? organizer[0]?.full_name
        : organizer?.full_name) ?? "",
    status: isFull ? "full" : "available",
    action: isFull ? "waitlist" : "join",
    isHomologated: pitch?.is_homologated ?? false,
    participants,
    paymentMethod: data.payment_method,
    instructions: DEFAULT_MATCH_INSTRUCTIONS,
  };
}
