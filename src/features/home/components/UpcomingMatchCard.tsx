import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppRow, AppText, Button, Card } from "@/components/ui";
import { colors, spacing } from "@/theme";

export default function UpcomingMatchCard() {
  const router = useRouter();
  const { t } = useTranslation();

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
        onPress={() => router.push("/(tabs)/matches")}
        style={{ marginTop: spacing.s11 }}
      >
        {t("home.discoverMatches")}
        <Ionicons
          name="arrow-forward"
          size={16}
          color={colors.primary.DEFAULT}
        />
      </Button>
    </Card>
  );
}
