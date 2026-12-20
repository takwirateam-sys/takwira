import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { supabase } from "@/libs/supabase";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function getProjectId() {
  return (
    Constants.easConfig?.projectId ??
    Constants.expoConfig?.extra?.eas?.projectId ??
    null
  );
}

async function getAuthorizedExpoToken(requestPermission = true) {
  if (!Device.isDevice || (Platform.OS !== "ios" && Platform.OS !== "android")) {
    return null;
  }

  let permission = await Notifications.getPermissionsAsync();
  if (permission.status !== "granted" && requestPermission && permission.canAskAgain) {
    permission = await Notifications.requestPermissionsAsync();
  }
  if (permission.status !== "granted") return null;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Notifications",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#123D32",
    });
  }

  const projectId = getProjectId();
  if (!projectId) throw new Error("Expo EAS project ID is missing from app configuration");

  const result = await Notifications.getExpoPushTokenAsync({ projectId });
  return result.data;
}

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  const token = await getAuthorizedExpoToken();
  if (!token) return null;

  const platform = Platform.OS;
  if (platform !== "ios" && platform !== "android") return null;

  const { error } = await supabase.rpc("register_device_push_token", {
    p_expo_push_token: token,
    p_platform: platform,
    p_device_id: Device.deviceName ?? Device.modelId ?? null,
  });
  if (error) throw error;

  return token;
}

export async function unregisterCurrentPushToken(): Promise<void> {
  const token = await getAuthorizedExpoToken(false);
  if (!token) return;

  const { error } = await supabase.rpc("unregister_device_push_token", {
    p_expo_push_token: token,
  });
  if (error) throw error;
}
