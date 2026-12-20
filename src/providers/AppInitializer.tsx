import {
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import {
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect, useState, type PropsWithChildren } from "react";
import { View } from "react-native";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { registerForPushNotificationsAsync } from "@/features/notifications/services/push-notifications.service";
import { i18nReady } from "@/i18n";
import { useAuth } from "@/providers/AuthProvider";

export function AppInitializer({ children }: PropsWithChildren) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [languageReady, setLanguageReady] = useState(false);
  const [initializationComplete, setInitializationComplete] = useState(false);

  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  useEffect(() => {
    let mounted = true;

    i18nReady.then(() => {
      if (mounted) {
        setLanguageReady(true);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  const { isLoading: profileLoading } = useProfile(user?.id);

  useEffect(() => {
    if (!user?.id) return;

    let mounted = true;
    const openFromPush = (response: Notifications.NotificationResponse) => {
      const data = response.notification.request.content.data as { match_id?: unknown };
      if (typeof data.match_id === "string") {
        router.push({ pathname: "/matches/[id]", params: { id: data.match_id } });
      } else {
        router.push("/notifications");
      }
      void Notifications.clearLastNotificationResponseAsync();
    };

    void registerForPushNotificationsAsync().catch((error) => {
      console.warn("Push notification registration failed:", error);
    });

    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener(openFromPush);

    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (mounted && response) openFromPush(response);
    });

    return () => {
      mounted = false;
      responseSubscription.remove();
    };
  }, [user?.id, router]);

  const initialReady =
    (fontsLoaded || !!fontError) &&
    languageReady &&
    !authLoading &&
    (!user || !profileLoading);

  useEffect(() => {
    if (!initialReady || initializationComplete) {
      return;
    }

    let mounted = true;

    Promise.resolve().then(() => {
      if (mounted) {
        setInitializationComplete(true);
      }
    });

    return () => {
      mounted = false;
    };
  }, [initialReady, initializationComplete]);

  return (
    <View className="flex-1">
      {initializationComplete ? children : null}

      <AnimatedSplashOverlay ready={initializationComplete} />
    </View>
  );
}
