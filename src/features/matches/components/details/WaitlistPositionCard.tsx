import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { AppText, Card } from "@/components/ui";
import type { WaitlistPosition } from "@/features/reservations/services/waitlist.service";
import { colors } from "@/theme";

interface WaitlistPositionCardProps {
  position?: WaitlistPosition;
  loading?: boolean;
}

export default function WaitlistPositionCard({
  position,
  loading = false,
}: WaitlistPositionCardProps) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <Card padding="md" className="gap-3 border border-amber-200 bg-amber-50">
        <View className="flex-row items-center gap-2">
          <ActivityIndicator size="small" color="#B7791F" />
          <AppText variant="body-sm" color={colors.text.secondary}>
            {t("matches.waitlistPositionLoading")}
          </AppText>
        </View>
      </Card>
    );
  }

  if (!position || position.queue_total < 1) return null;

  const progress = Math.min(
    position.queue_position / position.queue_total,
    1,
  );

  return (
    <Card padding="md" className="gap-3 border border-amber-200 bg-amber-50">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 flex-row items-center gap-2">
          <Ionicons name="time-outline" size={20} color="#B7791F" />
          <AppText variant="label-md" color="#8A4B08">
            {t("matches.waitlistedStatus")}
          </AppText>
        </View>
        <View className="rounded-full bg-amber-100 px-3 py-1">
          <AppText variant="label-sm" color="#8A4B08">
            {t("matches.waitlistPosition", {
              position: position.queue_position,
              total: position.queue_total,
            })}
          </AppText>
        </View>
      </View>

      <View className="h-2 overflow-hidden rounded-full bg-amber-100">
        <View
          className="h-full rounded-full bg-amber-500"
          style={{ width: `${progress * 100}%` }}
        />
      </View>

      <AppText variant="body-sm" color="#79521C">
        {t("matches.waitlistPromotionHint")}
      </AppText>
    </Card>
  );
}
