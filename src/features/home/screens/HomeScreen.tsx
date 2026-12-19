import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { RefreshControl, View } from "react-native";

import { AppRow, AppScreen, AppText } from "@/components/ui";
import AvailableMatchesSection from "@/features/home/components/AvailableMatchesSection";
import HomeHeader from "@/features/home/components/HomeHeader";
import MatchFilters, {
  type MatchFilter,
} from "@/features/home/components/MatchFilters";
import UpcomingMatchCard from "@/features/home/components/UpcomingMatchCard";
import WelcomeSection from "@/features/home/components/WelcomeSection";
import { useHomeMatches } from "@/features/home/hooks/useHomeMatches";
import { useUpcomingMatch } from "@/features/home/hooks/useUpcomingMatch";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useAuth } from "@/providers/AuthProvider";
import { colors, spacing } from "@/theme";

function getLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function HomeScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();

  const language = i18n.resolvedLanguage?.startsWith("ar") ? "ar" : "fr";

  const { data: profile } = useProfile(user?.id);
  const homeMatchesQuery = useHomeMatches(user?.id);
  const upcomingMatchQuery = useUpcomingMatch(user?.id);

  const [selectedFilter, setSelectedFilter] = useState<MatchFilter>("all");

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] ?? "";
  const positionLabel = profile?.position
    ? t(`profile.positions.${profile.position}`)
    : "";
  const levelLabel = profile?.skill_level
    ? t(`profile.skillLevels.${profile.skill_level}`)
    : "";
  const matches = homeMatchesQuery.data ?? [];

  const filteredMatches = useMemo(() => {
    const today = new Date();
    const todayString = getLocalDate(today);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowString = getLocalDate(tomorrow);

    if (selectedFilter === "today") {
      return matches.filter((match) => match.date === todayString);
    }

    if (selectedFilter === "tomorrow") {
      return matches.filter((match) => match.date === tomorrowString);
    }

    return matches;
  }, [matches, selectedFilter]);

  return (
    <AppScreen
      scrollable
      edges={[]}
      headerBackgroundColor={colors.background.surface}
      headerContainerStyle={{ paddingBottom: spacing.s8 }}
      header={<HomeHeader />}
      refreshControl={
        <RefreshControl
          refreshing={homeMatchesQuery.isRefetching || upcomingMatchQuery.isRefetching}
          onRefresh={() => {
            void Promise.all([
              homeMatchesQuery.refetch(),
              upcomingMatchQuery.refetch(),
            ]);
          }}
          tintColor={colors.primary.DEFAULT}
          colors={[colors.primary.DEFAULT]}
        />
      }
    >
      <View className="gap-6 px-5 pt-3">
        <WelcomeSection
          firstName={firstName}
          position={positionLabel}
          level={levelLabel}
        />

        <UpcomingMatchCard
          match={upcomingMatchQuery.data ?? null}
          language={language}
          isLoading={upcomingMatchQuery.isLoading}
          hasError={upcomingMatchQuery.isError}
          onRetry={() => void upcomingMatchQuery.refetch()}
        />

        <View className="gap-4">
          <AppRow justify="space-between">
            <AppText variant="headline-sm" color={colors.primary.DEFAULT}>
              {t("home.discoverTitle")}
            </AppText>

            <AppText
              variant="label-md"
              color={colors.secondary.DEFAULT}
              onPress={() => router.push("/(tabs)/matches")}
            >
              {t("home.seeAll")}
            </AppText>
          </AppRow>

          <MatchFilters
            selected={selectedFilter}
            onSelect={setSelectedFilter}
          />

          <AvailableMatchesSection
            matches={filteredMatches}
            isLoading={homeMatchesQuery.isLoading}
            hasError={homeMatchesQuery.isError}
            onRetry={() => void homeMatchesQuery.refetch()}
            onSeeAll={() => router.push("/(tabs)/matches")}
            onMatchPress={(matchId) =>
              router.push({
                pathname: "/matches/[id]",
                params: { id: matchId },
              })
            }
          />
        </View>
      </View>
    </AppScreen>
  );
}
