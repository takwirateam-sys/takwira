import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Image, Pressable, View } from "react-native";

import AppBrand from "@/components/branding/AppBrand";
import { AppRow } from "@/components/ui";
import { useProfile } from "@/features/profile/hooks/useProfile";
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

  return (
    <View style={{ paddingHorizontal: paddingX }}>
      <AppRow align="center" justify="space-between">
        <AppBrand logoSize={42} textVariant="headline-md" />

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
      </AppRow>
    </View>
  );
}
