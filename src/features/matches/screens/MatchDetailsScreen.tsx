import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Alert, Pressable, View } from "react-native";

import { AppScreen, AppText, EmptyState } from "@/components/ui";
import MatchDetailsFooter from "@/features/matches/components/details/MatchDetailsFooter";
import MatchDetailsHeader from "@/features/matches/components/details/MatchDetailsHeader";
import MatchDetailsHero from "@/features/matches/components/details/MatchDetailsHero";
import MatchInstructionsSection from "@/features/matches/components/details/MatchInstructionsSection";
import MatchParticipantsSection from "@/features/matches/components/details/MatchParticipantsSection";
import WaitlistPositionCard from "@/features/matches/components/details/WaitlistPositionCard";
import { useMatchDetails } from "@/features/matches/hooks/useMatchDetails";
import { useCancelReservation } from "@/features/reservations/hooks/useCancelReservation";
import { useCreateReservation } from "@/features/reservations/hooks/useCreateReservation";
import { useMyMatchReservation } from "@/features/reservations/hooks/useMyMatchReservation";
import { useMyWaitlistPosition } from "@/features/reservations/hooks/useMyWaitlistPosition";
import { useAuth } from "@/providers/AuthProvider";
import { colors, spacing } from "@/theme";

interface MatchDetailsScreenProps {
  matchId: string;
}

export default function MatchDetailsScreen({
  matchId,
}: MatchDetailsScreenProps) {
  const { t } = useTranslation();
  const { user } = useAuth();

  const matchQuery = useMatchDetails(matchId);
  const reservationQuery = useMyMatchReservation(matchId, user?.id);
  const createReservation = useCreateReservation();
  const cancelReservation = useCancelReservation();

  const match = matchQuery.data;
  const reservation = reservationQuery.data;

  const reservationStatus =
    reservation?.status === "confirmed" || reservation?.status === "waitlisted"
      ? reservation.status
      : null;

  const waitlistPositionQuery = useMyWaitlistPosition(
    matchId,
    user?.id,
    reservationStatus === "waitlisted",
  );

  const handleReserve = async () => {
    if (reservation || !match || !match.action) return;

    try {
      const createdReservation = await createReservation.mutateAsync(matchId);

      await reservationQuery.refetch();

      if (createdReservation.status === "confirmed") {
        router.push({
          pathname: "/matches/[id]/reservation-confirmed",
          params: { id: matchId },
        });

        return;
      }

      if (createdReservation.status === "waitlisted") {
        Alert.alert(t("matches.waitlistedStatus"), t("matches.waitlistJoined"));
      }
    } catch {
      Alert.alert(
        t("common.errors.generic"),
        t("reservations.errors.createFailed"),
      );
    }
  };

  const handleLeaveWaitlist = () => {
    if (!reservation || reservation.status !== "waitlisted") return;

    Alert.alert(
      t("reservations.leaveWaitlistConfirmTitle"),
      t("reservations.leaveWaitlistConfirmMessage"),
      [
        {
          text: t("reservations.keepWaitlistPlace"),
          style: "cancel",
        },
        {
          text: t("reservations.confirmLeaveWaitlist"),
          style: "destructive",
          onPress: async () => {
            try {
              await cancelReservation.mutateAsync(reservation.id);
              await reservationQuery.refetch();
              Alert.alert(
                t("reservations.leaveWaitlistSuccessTitle"),
                t("reservations.leaveWaitlistSuccessMessage"),
              );
            } catch {
              Alert.alert(
                t("reservations.leaveWaitlistErrorTitle"),
                t("reservations.leaveWaitlistErrorMessage"),
              );
            }
          },
        },
      ],
    );
  };

  const handleViewTicket = () => {
    if (reservationStatus !== "confirmed") return;

    router.push({
      pathname: "/matches/[id]/reservation-confirmed",
      params: { id: matchId, showBackButton: "true" },
    });
  };

  const isLoading =
    matchQuery.isLoading || (Boolean(user?.id) && reservationQuery.isLoading);

  const isError = matchQuery.isError || reservationQuery.isError;

  const handleRetry = () => {
    if (matchQuery.isError) void matchQuery.refetch();
    if (reservationQuery.isError) void reservationQuery.refetch();
  };

  return (
    <AppScreen
      scrollable
      backgroundColor={colors.background.DEFAULT}
      header={<MatchDetailsHeader />}
      edges={[]}
      headerBackgroundColor={colors.background.surface}
      headerContainerStyle={{
        paddingHorizontal: 2 * spacing.s10,
        paddingVertical: 2 * spacing.s8,
      }}
      footer={
        match && !isLoading && !isError ? (
          <MatchDetailsFooter
            match={match}
            reservationStatus={reservationStatus}
            onReserve={handleReserve}
            onViewTicket={handleViewTicket}
            onLeaveWaitlist={handleLeaveWaitlist}
            loading={createReservation.isPending}
            leaveLoading={cancelReservation.isPending}
          />
        ) : undefined
      }
    >
      <View className="flex-1 gap-5 px-5 pb-8 pt-4">
        {isLoading ? (
          <View className="items-center py-16">
            <ActivityIndicator color={colors.primary.DEFAULT} />
          </View>
        ) : isError ? (
          <View className="items-center gap-3 py-10">
            <AppText variant="body-md" color={colors.text.secondary}>
              {t("common.errors.generic")}
            </AppText>

            <Pressable onPress={handleRetry}>
              <AppText variant="label-md" color={colors.primary.DEFAULT}>
                {t("common.actions.retry")}
              </AppText>
            </Pressable>
          </View>
        ) : !match ? (
          <EmptyState
            title={t("matches.details.notFound")}
            description={t("matches.details.notFoundDescription")}
          />
        ) : (
          <>
            <MatchDetailsHero match={match} />
            {reservationStatus === "waitlisted" && (
              <WaitlistPositionCard
                position={waitlistPositionQuery.data ?? undefined}
                loading={waitlistPositionQuery.isLoading}
              />
            )}
            <MatchParticipantsSection match={match} />
            <MatchInstructionsSection match={match} />
          </>
        )}
      </View>
    </AppScreen>
  );
}
