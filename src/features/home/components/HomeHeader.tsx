import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import AppBrand from "@/components/branding/AppBrand";
import { AppRow, AppText } from "@/components/ui";
import { useUnreadNotificationCount } from "@/features/notifications/hooks/useNotifications";
import { colors, spacing } from "@/theme";

interface HomeHeaderProps {
  paddingX?: number;
}

export default function HomeHeader({
  paddingX = spacing.s10,
}: HomeHeaderProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const { data: unreadCount = 0 } = useUnreadNotificationCount();

  return (
    <View style={{ paddingHorizontal: paddingX }}>
      <AppRow align="center" justify="space-between">
        <AppBrand logoSize={42} textVariant="headline-md" />

        <Pressable
          onPress={() => router.push("/notifications")}
          accessibilityRole="button"
          accessibilityLabel={t("notifications.open")}
          className="relative h-11 w-11 items-center justify-center rounded-full bg-white"
        >
          <Ionicons
            name="notifications-outline"
            size={23}
            color={colors.primary.DEFAULT}
          />
          {unreadCount > 0 ? (
            <View className="absolute right-0 top-0 min-w-[18px] items-center justify-center rounded-full bg-[#DC3545] px-1 py-0.5">
              <AppText variant="label-sm" color="#FFFFFF">
                {unreadCount > 99 ? "99+" : unreadCount}
              </AppText>
            </View>
          ) : null}
        </Pressable>
      </AppRow>
    </View>
  );
}
