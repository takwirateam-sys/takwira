import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { AppRow, AppText } from "@/components/ui";
import { isRTL } from "@/i18n/direction";
import { colors } from "@/theme";

const positions = [
  { id: "goalkeeper", icon: "hand-left-outline" },
  { id: "defender", icon: "shield-outline" },
  { id: "midfielder", icon: "swap-horizontal" },
  { id: "attacker", icon: "flash-outline" },
] as const;

type Position = (typeof positions)[number]["id"];

interface PositionSelectorProps {
  value: Position | null;
  onChange: (position: Position) => void;
}

export default function PositionSelector({
  value,
  onChange,
}: PositionSelectorProps) {
  const { t, i18n } = useTranslation();
  const rtl = isRTL(i18n.resolvedLanguage || i18n.language);

  return (
    <View className="gap-2">
      <AppRow align="center" justify="space-between">
        <AppText variant="label-lg">{t("profile.preferredPosition")}</AppText>

        <AppText variant="label-md" color={colors.text.secondary}>
          {value ? t("profile.oneChoice") : t("profile.selectOne")}
        </AppText>
      </AppRow>

      <View
        className="flex-row flex-wrap gap-2"
        style={{ flexDirection: rtl ? "row-reverse" : "row" }}
      >
        {positions.map((position) => {
          const selected = value === position.id;

          return (
            <Pressable
              key={position.id}
              onPress={() => onChange(position.id)}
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
                name={position.icon}
                size={19}
                color={selected ? colors.text.inverse : colors.text.primary}
              />

              <AppText
                variant="label-md"
                color={selected ? colors.text.inverse : colors.text.primary}
              >
                {t(`profile.positions.${position.id}`)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
