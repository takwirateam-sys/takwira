import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { AppRow, AppText, Button, Card } from "@/components/ui";
import type { Match } from "@/features/matches/types/match.types";
import { colors, spacing } from "@/theme";

interface UpcomingMatchCardProps {
  match: Match | null;
  language: "fr" | "ar";
  isLoading: boolean;
  hasError: boolean;
  onRetry: () => void;
}

export default function UpcomingMatchCard({
  match,
  language,
  isLoading,
  hasError,
  onRetry,
}: UpcomingMatchCardProps) {
  const router = useRouter();
  const { t } = useTranslation();

  const title = match
    ? language === "ar"
      ? match.title_ar || match.title_fr
      : match.title_fr || match.title_ar
    : "";

  const handlePress = () => {
    if (match) {
      router.push({
        pathname: "/matches/[id]",
        params: { id: match.id },
      });
    } else {
      router.push("/(tabs)/matches");
    }
  };

  return (
    <Card className="overflow-hidden bg-primary" padding="lg">
      <AppRow justify="space-between">
        <View className="rounded-full bg-white/15 px-3 py-1">
          <AppText variant="label-sm" color={colors.text.inverse}>
            {t("home.upcomingMatch")}
          </AppText>
        </View>

        <Ionicons name="football" size={25} color={colors.text.inverse} />
      </AppRow>

      {isLoading ? (
        <View className="items-center py-8">
          <ActivityIndicator color={colors.text.inverse} />
        </View>
      ) : hasError ? (
        <>
          <AppText
            variant="body-sm"
            color={colors.text.inverse}
            style={{ marginTop: spacing.s11 }}
          >
            {t("common.errors.generic")}
          </AppText>

          <Button
            variant="inverted"
            size="md"
            onPress={onRetry}
            style={{ marginTop: spacing.s5 }}
          >
            {t("common.actions.retry")}
          </Button>
        </>
      ) : match ? (
        <>
          <AppText
            variant="headline-md"
            color={colors.text.inverse}
            style={{ marginTop: spacing.s11 }}
          >
            {title}
          </AppText>

          <AppText
            variant="body-sm"
            color="#D5E5DC"
            style={{ marginTop: spacing.s5 }}
          >
            {match.venue} · {match.location}
          </AppText>

          <AppRow justify="space-between" style={{ marginTop: spacing.s5 }}>
            <AppText variant="body-sm" color={colors.text.inverse}>
              {match.dateLabel} · {match.time}
            </AppText>

            <AppText variant="body-sm" color={colors.text.inverse}>
              {match.players}/{match.capacity}
            </AppText>
          </AppRow>

          <Button
            variant="inverted"
            size="md"
            onPress={handlePress}
            style={{ marginTop: spacing.s11 }}
          >
            {t("home.seeAll")}
            <Ionicons
              name="arrow-forward"
              size={16}
              color={colors.primary.DEFAULT}
            />
          </Button>
        </>
      ) : (
        <>
          <AppText
            variant="headline-md"
            color={colors.text.inverse}
            style={{ marginTop: spacing.s11 }}
          >
            {t("home.noUpcomingMatch")}
          </AppText>

          <AppText
            variant="body-sm"
            color="#D5E5DC"
            style={{ marginTop: spacing.s5 }}
          >
            {t("home.findMatchDescription")}
          </AppText>

          <Button
            variant="inverted"
            size="md"
            onPress={handlePress}
            style={{ marginTop: spacing.s11 }}
          >
            {t("home.discoverMatches")}
            <Ionicons
              name="arrow-forward"
              size={16}
              color={colors.primary.DEFAULT}
            />
          </Button>
        </>
      )}
    </Card>
  );
}
