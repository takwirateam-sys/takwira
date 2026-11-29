import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppText, Button } from "@/components/ui";
import { APP_ENTRY_ROUTE } from "@/config/app-entry";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { isProfileComplete } from "@/features/profile/services/profileService";
import { useAuth } from "@/providers/AuthProvider";

export function AppNavigator() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const { data: profile, isError, refetch } = useProfile(user?.id);

  const isDevPreview = __DEV__ && APP_ENTRY_ROUTE !== "/";
  const hasCompleteProfile = isProfileComplete(profile ?? null);

  if (user && isError) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F8F9F7] px-6">
        <AppText className="text-center">{t("common.errors.generic")}</AppText>

        <Button onPress={() => void refetch()}>
          {t("common.actions.retry")}
        </Button>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Public routes */}
      <Stack.Screen name="index" />
      <Stack.Screen name="verify-phone" />
      <Stack.Screen name="(organizer)" />
      {/* Profile creation or modification */}
      <Stack.Protected guard={isDevPreview || !!user}>
        <Stack.Screen name="create-profile" />
      </Stack.Protected>

      {/* Application accessible only with a complete profile */}
      <Stack.Protected guard={isDevPreview || (!!user && hasCompleteProfile)}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="matches/[id]" />
        <Stack.Screen name="matches/[id]/reservation-confirmed" />
      </Stack.Protected>
    </Stack>
  );
}
