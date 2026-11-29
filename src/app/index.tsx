import { Redirect } from "expo-router";

import { APP_ENTRY_ROUTE } from "@/config/app-entry";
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
  } = useProfile(user?.id);

  if (__DEV__ && APP_ENTRY_ROUTE !== "/") {
    return <Redirect href={APP_ENTRY_ROUTE} />;
  }

  if (authLoading || (user && profileLoading)) {
    return null;
  }

  if (!user) {
    return <PhoneEntryScreen />;
  }

  if (profile?.is_organizer) {
    return <Redirect href="/(organizer)/home" />;
  }

  if (!isProfileComplete(profile ?? null)) {
    return <Redirect href="/create-profile" />;
  }

  return <Redirect href="/(tabs)/home" />;
}
