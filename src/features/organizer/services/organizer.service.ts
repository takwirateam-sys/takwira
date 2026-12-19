import { getGovernorateAndDelegationLabel } from "@/constants/tunisia-regions";
import type { OrganizerMatch } from "@/features/organizer/types/organizer-match.types";
import type { MatchFormat } from "@/features/matches/types/match.types";
import i18n from "@/i18n";
import { localizedField } from "@/i18n/localized-field";
import { supabase } from "@/libs/supabase";

export async function getAssignedMatches(
  organizerId: string,
  language: string,
): Promise<OrganizerMatch[]> {
  const cutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString();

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
    `,
    )
    .eq("organizer_id", organizerId)
    .in("status", ["published"])
    .gt("ends_at", cutoff)
    .order("starts_at", { ascending: true });

  if (error) throw error;

  const matches = data ?? [];

  if (matches.length === 0) return [];

  const matchIds = matches.map((match) => match.id);

  const { data: reservations, error: reservationsError } = await supabase
    .from("reservations")
    .select("match_id")
    .in("match_id", matchIds)
    .eq("status", "confirmed");

  if (reservationsError) throw reservationsError;

  const playerCounts = new Map<string, number>();

  for (const reservation of reservations ?? []) {
    playerCounts.set(
      reservation.match_id,
      (playerCounts.get(reservation.match_id) ?? 0) + 1,
    );
  }

  return matches.map((match) => {
    const pitch = Array.isArray(match.pitches)
      ? match.pitches[0]
      : match.pitches;

    const venue = Array.isArray(pitch?.venues)
      ? pitch.venues[0]
      : pitch?.venues;

    const start = new Date(match.starts_at);
    const end = new Date(match.ends_at);
    const unspecified = i18n.t("common.notSpecified", { lng: language });

    return {
      id: match.id,
      title: match.title_fr,
      titleAr: match.title_ar,
      venue:
        localizedField(venue?.name_fr, venue?.name_ar, language) || unspecified,
      pitch:
        localizedField(pitch?.name_fr, pitch?.name_ar, language) || unspecified,
      location:
        getGovernorateAndDelegationLabel(
          venue?.governorate_code,
          venue?.delegation_code,
          language,
        ) || "",
      startsAt: match.starts_at,
      endsAt: match.ends_at,
      dateLabel: start.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "short",
      }),
      time: start.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      endTime: end.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      format: match.format as MatchFormat,
      players: playerCounts.get(match.id) ?? 0,
      capacity: match.capacity,
      status: match.status,
    };
  });
}
