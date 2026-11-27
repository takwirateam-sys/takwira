import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { AppText } from "@/components/ui";
import { colors } from "@/theme";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: keyof typeof Ionicons.glyphMap;
}

export default function EmptyState({
  title,
  description,
  icon = "file-tray-outline",
}: EmptyStateProps) {
  return (
    <View className="items-center justify-center gap-3 rounded-2xl bg-white px-6 py-8">
      <View className="h-14 w-14 items-center justify-center rounded-full bg-background-subtle">
        <Ionicons name={icon} size={28} color={colors.text.secondary} />
      </View>

      <AppText variant="label-lg" color={colors.primary.DEFAULT} align="center">
        {title}
      </AppText>

      {description ? (
        <AppText variant="body-sm" color={colors.text.secondary} align="center">
          {description}
        </AppText>
      ) : null}
    </View>
  );
}
