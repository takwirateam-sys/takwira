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

  // Pendant le chargement, on évite de retirer prématurément les routes.
  // Les permissions définitives sont appliquées dès que le profil est disponible.
  const organizerGuard =
    !!user && (profileLoading || (!isError && !!profile?.is_organizer));

  const playerGuard =
    !!user &&
    (profileLoading ||
      (!isError && !!profile?.is_player && !profile?.is_organizer));

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Routes publiques */}
      <Stack.Screen name="index" />
      <Stack.Screen name="verify-phone" />

      {/* Routes accessibles aux utilisateurs connectés */}
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="create-profile" />
      </Stack.Protected>

      {/* Espace organisateur exclusivement */}
      <Stack.Protected guard={organizerGuard}>
        <Stack.Screen name="(organizer)" />
      </Stack.Protected>

      {/* Espace joueur exclusivement */}
      <Stack.Protected guard={playerGuard}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="matches/[id]" />
        <Stack.Screen name="matches/[id]/reservation-confirmed" />
      </Stack.Protected>
    </Stack>
  );
}
