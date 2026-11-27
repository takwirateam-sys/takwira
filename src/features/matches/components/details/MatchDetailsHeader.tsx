import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { AppRow, AppText } from "@/components/ui";
import { colors } from "@/theme";

export default function MatchDetailsHeader() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const isArabic = i18n.resolvedLanguage?.startsWith("ar");

  return (
    <AppRow align="center" justify="space-between">
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel={t("common.back")}
        className="h-10 w-10 items-center justify-center rounded-full bg-background"
      >
        <Ionicons
          name={isArabic ? "arrow-forward" : "arrow-back"}
          size={21}
          color={colors.primary.DEFAULT}
        />
      </Pressable>

      <View className="flex-1 items-center">
        <AppText variant="headline-sm" color={colors.primary.DEFAULT}>
          {t("matches.details.headerTitle")}
        </AppText>
      </View>
      <View className="h-10 w-10" />
    </AppRow>
  );
}
