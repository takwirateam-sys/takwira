import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppRow, AppScreen, AppText } from "@/components/ui";
import AvailableMatchesSection from "@/features/home/components/AvailableMatchesSection";
import HomeHeader from "@/features/home/components/HomeHeader";
import MatchFilters, {
  type MatchFilter,
} from "@/features/home/components/MatchFilters";
import UpcomingMatchCard from "@/features/home/components/UpcomingMatchCard";
import WelcomeSection from "@/features/home/components/WelcomeSection";
import { mockMatches } from "@/features/home/data/mockMatches";
import { mockPlayerProfile } from "@/features/profile/data/mockPlayerProfile";
import { colors, spacing } from "@/theme";
function getLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const profile = mockPlayerProfile;

  const firstName = profile.fullName.trim().split(/\s+/)[0] ?? "";

  const positionLabel = t(`profile.positions.${profile.position}`);
  const levelLabel = t(`profile.skillLevels.${profile.skillLevel}`);
  const [selectedFilter, setSelectedFilter] = useState<MatchFilter>("all");

  // Données temporaires : elles seront remplacées par l'API NestJS.
  const [matches] = useState(mockMatches);
  const [isLoading] = useState(false);
  const [hasError, setHasError] = useState(true);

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

  const handleRetry = () => {
    // Le chargement réel sera ajouté avec l'intégration de l'API.
    setHasError(false);
  };

  return (
    <AppScreen
      scrollable
      edges={[]}
      headerBackgroundColor={colors.background.surface}
      headerContainerStyle={{ paddingBottom: spacing.s8 }}
      header={<HomeHeader />}
    >
      <View className="gap-6 px-5 pt-3">
        <View className="gap-0">
          <WelcomeSection
            firstName={firstName}
            position={positionLabel}
            level={levelLabel}
          />
        </View>

        <UpcomingMatchCard />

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
            isLoading={isLoading}
            hasError={hasError}
            onRetry={handleRetry}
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
