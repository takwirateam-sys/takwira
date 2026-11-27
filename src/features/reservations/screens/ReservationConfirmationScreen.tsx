import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, View } from "react-native";

import { AppScreen, AppText, Button } from "@/components/ui";
import MatchInstructionsSection from "@/features/matches/components/details/MatchInstructionsSection";
import { mockMatchDetails } from "@/features/matches/data/mockMatchDetails";
import ReservationTicket from "@/features/reservations/components/ReservationTicket";
import { colors } from "@/theme";

interface Props {
  matchId: string;
}

export default function ReservationConfirmationScreen({ matchId }: Props) {
  const { t } = useTranslation();
  const match = mockMatchDetails[matchId];

  if (!match) {
    return (
      <AppScreen>
        <View className="flex-1 items-center justify-center gap-4 p-5">
          <AppText>{t("matches.details.notFound")}</AppText>
          <Button onPress={() => router.replace("/(tabs)/matches")}>
            {t("reservations.backToMatches")}
          </Button>
        </View>
      </AppScreen>
    );
  }

  const reservationReference = `TAK-${match.id}-${match.date.replace(/-/g, "")}`;
  const playerName = "Mohamed Ben Ali";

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

        {/* Detachable reservation ticket */}
        <ReservationTicket
          match={match}
          reference={reservationReference}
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
