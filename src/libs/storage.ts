import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

export const appStorage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === "web") {
      if (typeof window === "undefined") return null;

      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    }

    return AsyncStorage.getItem(key);
  },

  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === "web") {
      if (typeof window === "undefined") return;

      try {
        window.localStorage.setItem(key, value);
      } catch {
        // Stockage indisponible : on continue sans persistance.
      }

      return;
    }

    await AsyncStorage.setItem(key, value);
  },

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === "web") {
      if (typeof window === "undefined") return;

      try {
        window.localStorage.removeItem(key);
      } catch {
        // Stockage indisponible : on continue sans persistance.
      }

      return;
    }

    await AsyncStorage.removeItem(key);
  },
};
