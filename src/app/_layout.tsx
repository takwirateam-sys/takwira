import "@/global.css";

import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";

import * as SplashScreen from "expo-splash-screen";
import { useColorScheme } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";

import { QueryProvider } from "@/libs/tanstackquery/QueryProvider";
import { AppInitializer } from "@/providers/AppInitializer";
import { AppNavigator } from "@/providers/AppNavigator";
import { AuthProvider } from "@/providers/AuthProvider";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <QueryProvider>
      <AuthProvider>
        <KeyboardProvider>
          <ThemeProvider
            value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
          >
            <AppInitializer>
              <AppNavigator />
            </AppInitializer>
          </ThemeProvider>
        </KeyboardProvider>
      </AuthProvider>
    </QueryProvider>
  );
}
