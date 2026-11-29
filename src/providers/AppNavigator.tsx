import { Stack } from "expo-router";

import { useProfile } from "@/features/profile/hooks/useProfile";
import { useAuth } from "@/providers/AuthProvider";

export function AppNavigator() {
  const { user } = useAuth();

  const {
    data: profile,
    isLoading: profileLoading,
    isError,
  } = useProfile(user?.id);

  const organizerGuard =
    !!user && (profileLoading || (!isError && !!profile?.is_organizer));

  const playerGuard =
    !!user &&
    (profileLoading ||
      (!isError && !!profile?.is_player && !profile?.is_organizer));

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="verify-phone" />

      <Stack.Protected guard={!!user}>
        <Stack.Screen name="create-profile" />
      </Stack.Protected>

      <Stack.Protected guard={organizerGuard}>
        <Stack.Screen name="organizer" />
      </Stack.Protected>

      <Stack.Protected guard={playerGuard}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="matches/[id]" />
        <Stack.Screen name="matches/[id]/reservation-confirmed" />
      </Stack.Protected>
    </Stack>
  );
}
