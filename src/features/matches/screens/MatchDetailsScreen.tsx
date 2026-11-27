import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppScreen, EmptyState } from "@/components/ui";
import MatchDetailsFooter from "@/features/matches/components/details/MatchDetailsFooter";
import MatchDetailsHeader from "@/features/matches/components/details/MatchDetailsHeader";
import MatchDetailsHero from "@/features/matches/components/details/MatchDetailsHero";
import MatchInstructionsSection from "@/features/matches/components/details/MatchInstructionsSection";
import MatchParticipantsSection from "@/features/matches/components/details/MatchParticipantsSection";
import { mockMatchDetails } from "@/features/matches/data/mockMatchDetails";
import { colors } from "@/theme";
import { router } from "expo-router";
interface MatchDetailsScreenProps {
  matchId: string;
}

export default function MatchDetailsScreen({
  matchId,
}: MatchDetailsScreenProps) {
  const { t } = useTranslation();
  const match = mockMatchDetails[matchId];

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
            onReserve={() => {
              router.push({
                pathname: "/matches/[id]/reservation-confirmed",
                params: { id: match.id },
              });
            }}
          />
        ) : undefined
      }
    >
      <View className="flex-1 gap-5 px-5 pt-4 pb-8">
        {!match ? (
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
