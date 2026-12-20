import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Image, Pressable, View } from "react-native";

import AppBrand from "@/components/branding/AppBrand";
import { AppRow, AppText } from "@/components/ui";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useUnreadNotificationCount } from "@/features/notifications/hooks/useNotifications";
import { getAvatarUrl } from "@/features/profile/services/profileService";
import { useAuth } from "@/providers/AuthProvider";
import { colors, spacing } from "@/theme";

interface HomeHeaderProps {
  paddingX?: number;
}

export default function HomeHeader({
  paddingX = spacing.s10,
}: HomeHeaderProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const { user } = useAuth();

  const { data: profile } = useProfile(user?.id);
  const avatarUrl = getAvatarUrl(profile?.avatar_path ?? null);
  const { data: unreadCount = 0 } = useUnreadNotificationCount();

  return (
    <View style={{ paddingHorizontal: paddingX }}>
      <AppRow align="center" justify="space-between">
        <AppBrand logoSize={42} textVariant="headline-md" />

        <View className="flex-row items-center gap-2">
        <Pressable
          onPress={() => router.push("/notifications")}
          accessibilityRole="button"
          accessibilityLabel={t("notifications.open")}
          className="relative h-11 w-11 items-center justify-center rounded-full bg-white"
        >
          <Ionicons name="notifications-outline" size={23} color={colors.primary.DEFAULT} />
          {unreadCount > 0 ? (
            <View className="absolute right-0 top-0 min-w-[18px] items-center justify-center rounded-full bg-[#DC3545] px-1 py-0.5">
              <AppText variant="label-sm" color="#FFFFFF">{unreadCount > 99 ? "99+" : unreadCount}</AppText>
            </View>
          ) : null}
        </Pressable>
        <Pressable
          onPress={() => router.push("/(tabs)/profile")}
          accessibilityRole="button"
          accessibilityLabel={t("home.openProfile")}
          className="h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-[#E7EFEA]"
        >
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              className="h-11 w-11 rounded-full"
              resizeMode="cover"
            />
          ) : (
            <Ionicons
              name="person-outline"
              size={22}
              color={colors.primary.DEFAULT}
            />
          )}
        </Pressable>
        </View>
      </AppRow>
    </View>
  );
}
