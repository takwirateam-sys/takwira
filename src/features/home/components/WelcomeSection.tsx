import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppRow, AppText } from "@/components/ui";
import { colors, spacing } from "@/theme";
import { Ionicons } from "@expo/vector-icons";

interface WelcomeSectionProps {
  firstName?: string;
  position?: string;
  level?: string;
  isOnline?: boolean;
}

export default function WelcomeSection({
  firstName = "Mohamed",
  position,
  level,
  isOnline = false,
}: WelcomeSectionProps) {
  const { t } = useTranslation();

  return (
    <View className="mt-2 gap-2">
      <AppRow justify="space-between" align="center">
        <AppText variant="headline-lg" color={colors.primary.DEFAULT}>
          {firstName
            ? t("home.playerGreeting", { name: firstName })
            : t("home.defaultGreeting")}
        </AppText>

        {isOnline && (
          <View className="rounded-full bg-background-subtle px-3 py-2">
            <AppText variant="label-md" color={colors.text.secondary}>
              ● {t("home.live")}
            </AppText>
          </View>
        )}
      </AppRow>

      {(position || level) && (
        <AppRow align="center" gap={spacing.s3}>
          {position && (
            <View className="flex-row items-center gap-1 rounded-full bg-background-accent px-3.5 py-2.5">
              <Ionicons
                name="football-outline"
                size={14}
                color={colors.primary.DEFAULT}
              />
              <AppText variant="label-md" color={colors.primary.DEFAULT}>
                {position}
              </AppText>
            </View>
          )}

          {level && (
            <View className="flex-row items-center gap-1 rounded-full bg-background-accent px-3.5 py-2.5">
              <Ionicons
                name="medal-outline"
                size={14}
                color={colors.primary.DEFAULT}
              />
              <AppText variant="label-md" color={colors.primary.DEFAULT}>
                {level}
              </AppText>
            </View>
          )}
        </AppRow>
      )}
    </View>
  );
}
