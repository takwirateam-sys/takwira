import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { AppRow, AppText } from "@/components/ui";
import { isRTL } from "@/i18n/direction";
import { colors, spacing } from "@/theme";

interface AuthStepHeaderProps {
  step: 1 | 2 | 3;
  hideProgress?: boolean;
}

export default function AuthStepHeader({
  step,
  hideProgress = false,
}: AuthStepHeaderProps) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const rtl = isRTL(i18n.resolvedLanguage || i18n.language);

  return (
    <AppRow align="center" justify="space-between">
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel={t("common.back")}
        className="h-11 w-11 items-center justify-center rounded-full border border-border bg-white"
      >
        <View style={{ transform: [{ scaleX: rtl ? -1 : 1 }] }}>
          <Ionicons
            name="chevron-back"
            size={24}
            color={colors.primary.DEFAULT}
          />
        </View>
      </Pressable>

      {!hideProgress && (
        <AppRow align="center" gap={spacing.s3}>
          <AppText variant="label-md" color={colors.primary.DEFAULT}>
            {step}/3
          </AppText>

          <View className="flex-row gap-1.5">
            {[1, 2, 3].map((item) => (
              <View
                key={item}
                className={`h-1.5 w-6 rounded-full ${
                  item <= step ? "bg-secondary" : "bg-border"
                }`}
              />
            ))}
          </View>
        </AppRow>
      )}
    </AppRow>
  );
}
