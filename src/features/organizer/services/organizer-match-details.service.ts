import type { MatchFormat } from "@/features/matches/types/match.types";
import type {
  OrganizerMatchDetails,
  OrganizerMatchGoal,
  OrganizerMatchPlayer,
} from "@/features/organizer/types/organizer-match-details.types";
import { getGovernorateAndDelegationLabel } from "@/constants/tunisia-regions";
import i18n from "@/i18n";
import { localizedField } from "@/i18n/localized-field";
import { supabase } from "@/libs/supabase";

export async function getOrganizerMatchDetails(
  matchId: string,
  organizerId: string,
  language: string,
): Promise<OrganizerMatchDetails> {
  const { data, error } = await supabase
    .from("matches")
    .select(
      `
      score_a,
      score_b,
      started_at,
      finished_at,
      paused_at,
      resumed_at,
      elapsed_seconds,
      match_goals (
        id,
        player_id,
        side,
        minute,
        created_at,
        player:profiles!match_goals_player_id_fkey (
          full_name
        )
      ),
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
          address_fr,
          address_ar,
          governorate_code,
          delegation_code
        )
      ),
      reservations (
        id,
        reference,
        status,
        attendance_status,
        attendance_method,
        player:profiles!reservations_player_id_fkey (
          id,
          full_name,
          avatar_path,
          position,
          skill_level
        )
      )
    `,
    )
    .eq("id", matchId)
    .eq("organizer_id", organizerId)
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error("Match introuvable ou accès non autorisé.");
  }

  const pitch = Array.isArray(data.pitches) ? data.pitches[0] : data.pitches;
  const venue = Array.isArray(pitch?.venues) ? pitch.venues[0] : pitch?.venues;
  const unspecified = i18n.t("common.notSpecified", { lng: language });
  const location = getGovernorateAndDelegationLabel(
    venue?.governorate_code,
    venue?.delegation_code,
    language,
  );

  const players: OrganizerMatchPlayer[] = (data.reservations ?? [])
    .filter((reservation) => reservation.status === "confirmed")
    .flatMap((reservation) => {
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
          reservationId: reservation.id,
          reference: reservation.reference,
          fullName: player.full_name,
          avatarUrl,
          position: player.position,
          skillLevel: player.skill_level,
          attendanceStatus: reservation.attendance_status,
          attendanceMethod: reservation.attendance_method,
        },
      ];
    });

  const start = new Date(data.starts_at);
  const end = new Date(data.ends_at);
  const goals: OrganizerMatchGoal[] = (data.match_goals ?? [])
    .map((goal) => {
      const player = Array.isArray(goal.player) ? goal.player[0] : goal.player;

      return {
        id: goal.id,
        playerId: goal.player_id,
        playerName: player?.full_name ?? "Joueur",
        side: goal.side as "a" | "b",
        minute: goal.minute,
        createdAt: goal.created_at,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    id: data.id,
    title: data.title_fr,
    titleAr: data.title_ar,
    venue: localizedField(venue?.name_fr, venue?.name_ar, language) || unspecified,
    pitch: localizedField(pitch?.name_fr, pitch?.name_ar, language) || unspecified,
    location: location || unspecified,
    address: localizedField(venue?.address_fr, venue?.address_ar, language),
    startsAt: data.starts_at,
    endsAt: data.ends_at,
    dateLabel: start.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }),
    startTime: start.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    endTime: end.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    format: data.format as MatchFormat,
    capacity: data.capacity,
    priceMillimes: data.price_millimes,
    status: data.status,
    players,
    scoreA: data.score_a,
    scoreB: data.score_b,
    startedAt: data.started_at,
    finishedAt: data.finished_at,
    pausedAt: data.paused_at,
    resumedAt: data.resumed_at,
    elapsedSeconds: data.elapsed_seconds,
    goals,
  };
}
