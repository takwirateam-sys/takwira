import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { AppRow, AppText } from "@/components/ui";
import { isRTL } from "@/i18n/direction";
import { colors } from "@/theme";

const skillLevels = [
  { id: "beginner", icon: "leaf-outline" },
  { id: "intermediate", icon: "trending-up-outline" },
  { id: "advanced", icon: "ribbon-outline" },
  { id: "competitive", icon: "trophy-outline" },
] as const;

type SkillLevel = (typeof skillLevels)[number]["id"];

interface SkillLevelSelectorProps {
  value: SkillLevel | null;
  onChange: (level: SkillLevel) => void;
}

export default function SkillLevelSelector({
  value,
  onChange,
}: SkillLevelSelectorProps) {
  const { t, i18n } = useTranslation();
  const rtl = isRTL(i18n.resolvedLanguage || i18n.language);

  return (
    <View className="gap-2">
      <AppRow align="center" justify="space-between">
        <AppText variant="label-lg">{t("profile.skillLevel")}</AppText>

        <AppText variant="label-md" color={colors.text.secondary}>
          {value ? t("profile.oneChoice") : t("profile.selectSkillLevel")}
        </AppText>
      </AppRow>

      <View
        className="flex-row flex-wrap gap-2"
        style={{ flexDirection: rtl ? "row-reverse" : "row" }}
      >
        {skillLevels.map((level) => {
          const selected = value === level.id;

          return (
            <Pressable
              key={level.id}
              onPress={() => onChange(level.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              className="h-11 flex-row items-center justify-center gap-2 rounded-xl px-3"
              style={{
                backgroundColor: selected
                  ? colors.primary.light
                  : colors.background.surface,
                minWidth: 130,
                flexGrow: 1,
                flexBasis: "40%",
                borderWidth: 1,
                borderColor: selected
                  ? colors.primary.light
                  : colors.input.border,
              }}
            >
              <Ionicons
                name={level.icon}
                size={19}
                color={selected ? colors.text.inverse : colors.text.primary}
              />

              <AppText
                variant="label-md"
                color={selected ? colors.text.inverse : colors.text.primary}
              >
                {t(`profile.skillLevels.${level.id}`)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
