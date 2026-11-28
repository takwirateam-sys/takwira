import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Alert, Pressable, View } from "react-native";

import { AppScreen, AppText, EmptyState } from "@/components/ui";
import MatchDetailsFooter from "@/features/matches/components/details/MatchDetailsFooter";
import MatchDetailsHeader from "@/features/matches/components/details/MatchDetailsHeader";
import MatchDetailsHero from "@/features/matches/components/details/MatchDetailsHero";
import MatchInstructionsSection from "@/features/matches/components/details/MatchInstructionsSection";
import MatchParticipantsSection from "@/features/matches/components/details/MatchParticipantsSection";
import { useMatchDetails } from "@/features/matches/hooks/useMatchDetails";
import { useCreateReservation } from "@/features/reservations/hooks/useCreateReservation";
import { colors } from "@/theme";

interface MatchDetailsScreenProps {
  matchId: string;
}

export default function MatchDetailsScreen({
  matchId,
}: MatchDetailsScreenProps) {
  const { t } = useTranslation();

  const { data: match, isLoading, isError, refetch } = useMatchDetails(matchId);

  const createReservation = useCreateReservation();

  const handleReserve = async () => {
    try {
      await createReservation.mutateAsync(matchId);
      router.push({
        pathname: "/matches/[id]/reservation-confirmed",
        params: {
          id: matchId,
        },
      });
    } catch {
      Alert.alert(
        t("common.errors.generic"),
        t("reservations.errors.createFailed"),
      );
    }
  };

  return (
    <AppScreen
      scrollable
      backgroundColor={colors.background.DEFAULT}
      header={<MatchDetailsHeader />}
      edges={[]}
      headerBackgroundColor={colors.background.surface}
      headerContainerStyle={{
        paddingHorizontal: 20,
        paddingVertical: 12,
      }}
      footer={
        match ? (
          <MatchDetailsFooter
            match={match}
            onReserve={handleReserve}
            loading={createReservation.isPending}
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

            <Pressable onPress={() => void refetch()}>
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
            <MatchParticipantsSection match={match} />
            <MatchInstructionsSection match={match} />
          </>
        )}
      </View>
    </AppScreen>
  );
}
