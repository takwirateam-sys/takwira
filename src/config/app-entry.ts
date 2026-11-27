import type { Href } from "expo-router";

type DevEntry = "onboarding" | "home" | "matches" | "profile";

const routes: Record<DevEntry, Href> = {
  onboarding: "/",
  home: "/(tabs)/home",
  matches: "/(tabs)/matches",
  profile: "/(tabs)/profile",
};

const configuredEntry = process.env.EXPO_PUBLIC_DEV_ENTRY as DevEntry;

export const APP_ENTRY_ROUTE: Href = __DEV__
  ? (routes[configuredEntry] ?? routes.onboarding)
  : routes.onboarding;
