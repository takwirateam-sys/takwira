import { getGovernorateAndDelegationLabel } from "@/constants/tunisia-regions";
import type { MatchDetails } from "@/features/matches/types/match-details.types";
import type { Match } from "@/features/matches/types/match.types";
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
  waitlist_capacity,
  price_millimes,
  status,
  google_maps_url,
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

export interface MyMatches {
  upcoming: Match[];
  history: Match[];
}

interface MatchReservationCounts {
  confirmed: number;
  waitlisted: number;
}

interface MatchReservationCountRow {
  match_id: string;
  confirmed_count: number;
  waitlisted_count: number;
}

interface MatchOrganizerRow {
  match_id: string;
  organizer_name: string | null;
}

interface MatchParticipant {
  id: string;
  full_name: string | null;
  avatar_path: string | null;
}

interface MatchParticipantView {
  id: string;
  displayName: string;
  avatarUrl: string | null;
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

/**
 * Récupère les noms des organisateurs via la RPC sécurisée.
 * Évite les restrictions RLS sur la table profiles.
 */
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

function mapMatch(
  data: any,
  players: number,
  waitlistedPlayers: number,
  organizer: string,
  language: string,
): Match {
  const start = new Date(data.starts_at);
  const end = new Date(data.ends_at);

  const duration = Math.round((end.getTime() - start.getTime()) / 60_000);

  const waitlistCapacity = data.waitlist_capacity ?? 0;
  const isFull = players >= data.capacity;
  const isWaitlistFull = waitlistedPlayers >= waitlistCapacity;

  return {
    id: data.id,
    googleMapsUrl: data.google_maps_url ?? null,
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
  };
}

/**
 * Tous les matchs publiés qui n'ont pas encore commencé.
 * Le classement chronologique existant est conservé.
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
  const matchIds = matches.map((match) => match.id);

  const [counts, organizers] = await Promise.all([
    getMatchReservationCounts(matchIds),
    getMatchOrganizers(matchIds),
  ]);

  return matches.map((match) => {
    const matchCounts = counts.get(match.id);

    return mapMatch(
      match,
      matchCounts?.confirmed ?? 0,
      matchCounts?.waitlisted ?? 0,
      organizers.get(match.id) ?? "",
      language,
    );
  });
}

/**
 * Matchs à venir réservés ou en liste d'attente.
 * L'historique reste limité aux réservations confirmées.
 */
export async function getMyMatches(
  userId: string,
  language: string,
): Promise<MyMatches> {
  const { data, error } = await supabase
    .from("reservations")
    .select(
      `
      id,
      status,
      match:matches!inner (
        ${MATCH_SELECT}
      )
    `,
    )
    .eq("player_id", userId)
    .in("status", ["confirmed", "waitlisted"]);

  if (error) throw error;

  const reservations = (data ?? [])
    .filter((reservation) => reservation.match)
    .map((reservation) => ({
      match: reservation.match as any,
      reservationStatus: reservation.status as "confirmed" | "waitlisted",
    }));

  const upcomingReservations = reservations.filter(
    ({ match }) =>
      match.status === "published" &&
      new Date(match.starts_at).getTime() > Date.now(),
  );

  const historyReservations = reservations.filter(
    ({ match, reservationStatus }) =>
      reservationStatus === "confirmed" && match.status === "completed",
  );

  upcomingReservations.sort(
    (a, b) =>
      new Date(a.match.starts_at).getTime() -
      new Date(b.match.starts_at).getTime(),
  );

  historyReservations.sort(
    (a, b) =>
      new Date(b.match.starts_at).getTime() -
      new Date(a.match.starts_at).getTime(),
  );

  const allMatches = [
    ...upcomingReservations.map(({ match }) => match),
    ...historyReservations.map(({ match }) => match),
  ];
  const matchIds = [...new Set(allMatches.map((match) => match.id))];

  const [counts, organizers] = await Promise.all([
    getMatchReservationCounts(matchIds),
    getMatchOrganizers(matchIds),
  ]);

  const mapWithCounts = (match: any, reservationStatus: "confirmed" | "waitlisted") => {
    const matchCounts = counts.get(match.id);
    const mapped = mapMatch(
      match,
      matchCounts?.confirmed ?? 0,
      matchCounts?.waitlisted ?? 0,
      organizers.get(match.id) ?? "",
      language,
    );

    mapped.reservationStatus = reservationStatus;
    return mapped;
  };

  const upcoming = await Promise.all(
    upcomingReservations.map(async ({ match, reservationStatus }) => {
      const mapped = mapWithCounts(match, reservationStatus);

      if (reservationStatus === "waitlisted") {
        const { data: positionData, error: positionError } = await supabase.rpc(
          "get_my_waitlist_position",
          { p_match_id: match.id },
        );

        if (positionError) throw positionError;

        const position = Array.isArray(positionData)
          ? positionData[0]
          : positionData;

        if (position) {
          mapped.waitlistPosition = position.queue_position;
          mapped.waitlistTotal = position.queue_total;
        }
      }

      return mapped;
    }),
  );

  return {
    upcoming,
    history: historyReservations.map(({ match, reservationStatus }) =>
      mapWithCounts(match, reservationStatus),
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
      waitlist_capacity,
      price_millimes,
      status,
      payment_method,
      google_maps_url,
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
      )
    `,
    )
    .eq("id", matchId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const [participantsResult, counts, organizers] = await Promise.all([
    supabase.rpc("get_match_participants", {
      p_match_id: matchId,
    }),
    getMatchReservationCounts([matchId]),
    getMatchOrganizers([matchId]),
  ]);

  if (participantsResult.error) throw participantsResult.error;

  const participants: MatchParticipantView[] = (
    (participantsResult.data ?? []) as MatchParticipant[]
  ).map((player) => ({
    id: player.id,
    displayName: player.full_name ?? "Joueur",
    avatarUrl: player.avatar_path
      ? supabase.storage.from("avatars").getPublicUrl(player.avatar_path).data
          .publicUrl
      : null,
  }));

  const matchCounts = counts.get(matchId);
  const players = matchCounts?.confirmed ?? participants.length;
  const waitlistedPlayers = matchCounts?.waitlisted ?? 0;
  const organizer = organizers.get(matchId) ?? "";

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

  const address = localizedField(
    venue?.address_fr,
    venue?.address_ar,
    language,
  );

  const unspecified = i18n.t("common.notSpecified", {
    lng: language,
  });

  const waitlistCapacity = data.waitlist_capacity ?? 0;
  const isFull = players >= data.capacity;
  const isWaitlistFull = waitlistedPlayers >= waitlistCapacity;

  const duration = Math.round((end.getTime() - start.getTime()) / 60_000);

  return {
    id: data.id,
    googleMapsUrl: data.google_maps_url ?? null,
    title: data.title_fr,
    title_fr: data.title_fr,
    title_ar: data.title_ar ?? "",
    venue: venueName || pitchName || unspecified,
    location: location || unspecified,
    governorateId: venue?.governorate_code ?? null,
    delegationId: venue?.delegation_code ?? null,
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
    waitlistCapacity,
    waitlistedPlayers,
    organizer,
    status: isFull ? "full" : "available",
    action: !isFull ? "join" : !isWaitlistFull ? "waitlist" : undefined,
    isHomologated: pitch?.is_homologated ?? false,
    participants,
    paymentMethod: data.payment_method,
    instructions: DEFAULT_MATCH_INSTRUCTIONS,
  };
}
