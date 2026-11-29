import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { AppText } from "@/components/ui";
import { colors } from "@/theme";

interface OrganizerMatchHeaderProps {
  onBack: () => void;
}

export default function OrganizerMatchHeader({
  onBack,
}: OrganizerMatchHeaderProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-row items-center gap-3">
      <Pressable
        onPress={onBack}
        className="h-10 w-10 items-center justify-center rounded-full bg-background"
        accessibilityRole="button"
        accessibilityLabel={t("common.back")}
      >
        <Ionicons name="arrow-back" size={21} color={colors.text.primary} />
      </Pressable>

      <View className="flex-1 gap-1">
        <AppText variant="headline-sm" color={colors.text.primary}>
          {t("organizer.details.title")}
        </AppText>
        <AppText variant="body-sm" color={colors.text.secondary}>
          {t("organizer.manager")}
        </AppText>
      </View>

      <Ionicons
        name="football-outline"
        size={25}
        color={colors.primary.DEFAULT}
      />
    </View>
  );
}
