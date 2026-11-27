import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { AppRow, AppText, EmptyState, ErrorState } from "@/components/ui";
import MatchCard from "@/features/matches/components/MatchCard";
import type { Match } from "@/features/matches/types/match.types";
import { colors, spacing } from "@/theme";

interface AvailableMatchesSectionProps {
  matches: Match[];
  isLoading?: boolean;
  hasError?: boolean;
  onRetry?: () => void;
  onSeeAll?: () => void;
  onMatchPress?: (matchId: string) => void;
}

export default function AvailableMatchesSection({
  matches,
  isLoading = false,
  hasError = false,
  onRetry,
  onSeeAll,
  onMatchPress,
}: AvailableMatchesSectionProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-4">
      <AppRow justify="space-between">
        <AppRow gap={spacing.s2}>
          <AppText variant="label-lg" color={colors.primary.DEFAULT}>
            {t("matches.availableTitle")}
          </AppText>

          <View className="rounded-full bg-background-subtle px-2.5 py-1">
            <AppText variant="label-sm" color={colors.text.secondary}>
              {t("matches.slotsCount", { count: matches.length })}
            </AppText>
          </View>
        </AppRow>
      </AppRow>

      {isLoading ? (
        <View className="items-center justify-center py-10">
          <ActivityIndicator color={colors.secondary.DEFAULT} />
        </View>
      ) : hasError ? (
        <ErrorState
          title={t("matches.errorTitle")}
          description={t("matches.errorDescription")}
          retryLabel={t("matches.retry")}
          onRetry={onRetry ?? (() => {})}
        />
      ) : matches.length === 0 ? (
        <EmptyState
          title={t("matches.emptyTitle")}
          description={t("matches.emptyDescription")}
          icon="football-outline"
        />
      ) : (
        <View className="gap-4">
          {matches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              onPress={(selectedMatch) => onMatchPress?.(selectedMatch.id)}
            />
          ))}
        </View>
      )}
    </View>
  );
}
