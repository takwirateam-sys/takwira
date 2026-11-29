import { Redirect } from "expo-router";
import { View } from "react-native";

import { AppText, Button } from "@/components/ui";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { isProfileComplete } from "@/features/profile/services/profileService";
import { useAuth } from "@/providers/AuthProvider";

import PhoneEntryScreen from "@/features/onboarding/screens/PhoneEntryScreen";

export default function Index() {
  const { user, loading: authLoading } = useAuth();

  const {
    data: profile,
    isLoading: profileLoading,
    isError,
    refetch,
  } = useProfile(user?.id);

  if (authLoading || (user && profileLoading)) {
    return null;
  }

  if (!user) {
    return <PhoneEntryScreen />;
  }

  if (isError) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F8F9F7] px-6">
        <AppText className="text-center">
          Une erreur est survenue lors du chargement de votre profil.
        </AppText>

        <Button onPress={() => void refetch()}>Réessayer</Button>
      </View>
    );
  }

  if (!isProfileComplete(profile ?? null)) {
    return <Redirect href="/create-profile" />;
  }

  if (profile?.is_organizer) {
    return <Redirect href="/(organizer)/home" />;
  }

  if (profile?.is_player) {
    return <Redirect href="/(tabs)/home" />;
  }

  return <Redirect href="/create-profile" />;
}
