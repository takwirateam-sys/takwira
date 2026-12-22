import { Image } from "expo-image";
import * as SplashScreen from "expo-splash-screen";
import { useRef, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import Animated, { Easing, Keyframe } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const DURATION = 600;

interface AnimatedSplashOverlayProps {
  ready: boolean;
}

export function AnimatedSplashOverlay({ ready }: AnimatedSplashOverlayProps) {
  const [nativeHidden, setNativeHidden] = useState(false);
  const [visible, setVisible] = useState(true);
  const hidingNativeSplash = useRef(false);

  if (!visible) return null;

  const hideNativeSplash = () => {
    if (hidingNativeSplash.current) return;
    hidingNativeSplash.current = true;

    SplashScreen.hideAsync()
      .catch((error) => console.warn("Could not hide the native splash screen:", error))
      .finally(() => setNativeHidden(true));
  };

  const splashKeyframe = new Keyframe({
    0: {
      transform: [{ scale: 1 }],
      opacity: 1,
    },
    20: {
      opacity: 1,
    },
    70: {
      opacity: 0,
      easing: Easing.elastic(0.7),
    },
    100: {
      opacity: 0,
      transform: [{ scale: 1 }],
      easing: Easing.elastic(0.7),
    },
  });

  const image = (
    <Image
      style={styles.image}
      source={require("@/assets/images/takwira-splash.png")}
      contentFit="contain"
      onLoad={hideNativeSplash}
      onError={({ error }) => {
        console.warn("Could not load the splash image:", error);
        hideNativeSplash();
      }}
    />
  );

  return nativeHidden && ready ? (
    <Animated.View
      entering={splashKeyframe.duration(DURATION).withCallback((finished) => {
        "worklet";

        if (finished) {
          scheduleOnRN(setVisible, false);
        }
      })}
      style={styles.splashOverlay}
    >
      {image}
    </Animated.View>
  ) : (
    <View style={styles.splashOverlay}>
      {image}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    width: Platform.OS === "ios" ? 300 : 240,
    height: Platform.OS === "ios" ? 300 : 240,
  },
  splashOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
});
