import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { AppText, Button } from "@/components/ui";
import { colors } from "@/theme";

interface ErrorStateProps {
  title: string;
  description?: string;
  retryLabel: string;
  onRetry: () => void;
}

export default function ErrorState({
  title,
  description,
  retryLabel,
  onRetry,
}: ErrorStateProps) {
  return (
    <View className="items-center justify-center gap-3 rounded-2xl bg-white px-6 py-8">
      <View className="h-14 w-14 items-center justify-center rounded-full bg-red-50">
        <Ionicons
          name="alert-circle-outline"
          size={28}
          color={colors.status.error}
        />
      </View>

      <AppText variant="label-lg" color={colors.primary.DEFAULT} align="center">
        {title}
      </AppText>

      {description ? (
        <AppText variant="body-sm" color={colors.text.secondary} align="center">
          {description}
        </AppText>
      ) : null}
      <View className="d-flex align-items-center justify-center">
        <Button variant="outlined" size="md" onPress={onRetry}>
          {retryLabel}
        </Button>
      </View>
    </View>
  );
}
