import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  View,
} from "react-native";

import { AppScreen, AppText, Button } from "@/components/ui";
import MatchInstructionsSection from "@/features/matches/components/details/MatchInstructionsSection";
import { useMatchDetails } from "@/features/matches/hooks/useMatchDetails";
import { useProfile } from "@/features/profile/hooks/useProfile";
import ReservationTicket from "@/features/reservations/components/ReservationTicket";
import { useCancelReservation } from "@/features/reservations/hooks/useCancelReservation";
import { useConfirmedReservation } from "@/features/reservations/hooks/useConfirmedReservation";
import { useAuth } from "@/providers/AuthProvider";
import { colors } from "@/theme";

interface Props {
  matchId: string;
  showBackButton?: boolean;
}

export default function ReservationConfirmationScreen({
  matchId,
  showBackButton = false,
}: Props) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();

  const matchQuery = useMatchDetails(matchId);
  const reservationQuery = useConfirmedReservation(matchId, user?.id);
  const profileQuery = useProfile(user?.id);
  const cancelReservationMutation = useCancelReservation();

  const match = matchQuery.data;
  const reservation = reservationQuery.data;
  const playerName = profileQuery.data?.full_name?.trim();

  const header = showBackButton ? (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel={t("common.back")}
      className="h-10 w-10 items-center justify-center rounded-full bg-background"
    >
      <Ionicons
        name={
          i18n.resolvedLanguage?.startsWith("ar")
            ? "arrow-forward"
            : "arrow-back"
        }
        size={21}
        color={colors.primary.DEFAULT}
      />
    </Pressable>
  ) : undefined;

  const headerContainerStyle = {
    paddingHorizontal: 20,
    paddingVertical: 12,
  };

  const handleCancelReservation = () => {
    if (!reservation || cancelReservationMutation.isPending) return;

    Alert.alert(
      t("reservations.cancelConfirmTitle"),
      t("reservations.cancelConfirmMessage"),
      [
        {
          text: t("reservations.keepReservation"),
          style: "cancel",
        },
        {
          text: t("reservations.confirmCancel"),
          style: "destructive",
          onPress: () => {
            router.replace("/(tabs)/matches");
            cancelReservationMutation.mutate(reservation.id, {
              onSuccess: () => {
                Alert.alert(
                  t("reservations.cancelSuccessTitle"),
                  t("reservations.cancelSuccessMessage"),
                  [
                    {
                      text:
                        t("common.actions.retry") === "Réessayer" ? "OK" : "OK",
                      onPress: () => router.replace("/(tabs)/matches"),
                    },
                  ],
                );
              },
              onError: () => {
                Alert.alert(
                  t("reservations.cancelErrorTitle"),
                  t("reservations.cancelErrorMessage"),
                );
              },
            });
          },
        },
      ],
    );
  };

  if (
    user &&
    matchId &&
    (matchQuery.isLoading ||
      reservationQuery.isLoading ||
      profileQuery.isLoading)
  ) {
    return (
      <AppScreen header={header} headerContainerStyle={headerContainerStyle}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary.DEFAULT} />
        </View>
      </AppScreen>
    );
  }

  if (matchQuery.isError || reservationQuery.isError || profileQuery.isError) {
    return (
      <AppScreen header={header} headerContainerStyle={headerContainerStyle}>
        <View className="flex-1 items-center justify-center gap-4 p-5">
          <AppText>{t("common.errors.generic")}</AppText>
          <Button
            onPress={() => {
              if (matchQuery.isError) void matchQuery.refetch();
              if (reservationQuery.isError) void reservationQuery.refetch();
              if (profileQuery.isError) void profileQuery.refetch();
            }}
          >
            {t("common.actions.retry")}
          </Button>
        </View>
      </AppScreen>
    );
  }

  if (!user || !match || !reservation || !playerName) {
    return (
      <AppScreen header={header} headerContainerStyle={headerContainerStyle}>
        <View className="flex-1 items-center justify-center gap-4 p-5">
          <AppText>{t("reservations.errors.notFound")}</AppText>
          <Button onPress={() => router.replace("/(tabs)/matches")}>
            {t("reservations.backToMatches")}
          </Button>
        </View>
      </AppScreen>
    );
  }

  const addToCalendar = async () => {
    const start = `${match.date.replace(/-/g, "")}T${match.startTime.replace(":", "")}00`;
    const end = `${match.date.replace(/-/g, "")}T${match.endTime.replace(":", "")}00`;

    const url =
      `https://calendar.google.com/calendar/render?action=TEMPLATE` +
      `&text=${encodeURIComponent(match.title)}` +
      `&dates=${start}/${end}` +
      `&details=${encodeURIComponent(match.address)}` +
      `&location=${encodeURIComponent(match.address)}`;

    await Linking.openURL(url);
  };

  return (
    <AppScreen
      edges={[]}
      scrollable
      backgroundColor={colors.background.DEFAULT}
      header={header}
      headerContainerStyle={headerContainerStyle}
    >
      <View className="gap-5 px-5 pb-8">
        {/* Confirmation header */}
        <View className="items-center gap-3 py-5">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-secondary">
            <Ionicons name="checkmark" size={46} color="#FFFFFF" />
            <View className="absolute -bottom-1 -right-1 h-9 w-9 items-center justify-center rounded-full border-4 border-background bg-white">
              <Ionicons
                name="football"
                size={17}
                color={colors.secondary.DEFAULT}
              />
            </View>
          </View>

          <AppText variant="headline-lg" color={colors.text.primary}>
            {t("reservations.confirmedTitle")}
          </AppText>

          <AppText
            variant="body-md"
            color={colors.text.secondary}
            style={{ textAlign: "center" }}
          >
            {t("reservations.confirmedDescription")}
          </AppText>
        </View>

        {/* Reservation ticket */}
        <ReservationTicket
          match={match}
          reservation={reservation}
          playerName={playerName}
        />

        {/* Match instructions */}
        <MatchInstructionsSection match={match} />

        {/* Actions */}
        <View className="gap-3">
          <Button fullWidth onPress={() => router.replace("/(tabs)/matches")}>
            {t("reservations.viewMyMatches")}
          </Button>

          <Button
            fullWidth
            variant="secondary"
            onPress={addToCalendar}
            icon={
              <Ionicons
                name="calendar-outline"
                size={19}
                color={colors.primary.DEFAULT}
              />
            }
          >
            {t("reservations.addToCalendar")}
          </Button>

          <Button
            fullWidth
            variant="error"
            onPress={handleCancelReservation}
            disabled={cancelReservationMutation.isPending}
            loading={cancelReservationMutation.isPending}
            icon={
              <Ionicons name="close-circle-outline" size={19} color="#DC2626" />
            }
          >
            {cancelReservationMutation.isPending
              ? t("reservations.cancelling")
              : t("reservations.cancel")}
          </Button>

          <Pressable
            onPress={() => router.replace("/(tabs)/home")}
            className="items-center py-3"
          >
            <AppText variant="label-lg" color={colors.text.secondary}>
              {t("reservations.backToHome")}
            </AppText>
          </Pressable>
        </View>
      </View>
    </AppScreen>
  );
}
