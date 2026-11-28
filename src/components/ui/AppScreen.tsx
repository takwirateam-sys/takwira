import { colors, spacing } from "@/theme";
import type { ReactNode } from "react";
import {
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

interface AppScreenProps {
  children: ReactNode;
  header?: ReactNode;
  headerBackgroundColor?: string;
  headerContainerStyle?: StyleProp<ViewStyle>;
  footer?: ReactNode;
  scrollable?: boolean;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: ScrollViewProps["contentContainerStyle"];
  refreshControl?: ScrollViewProps["refreshControl"];
  backgroundColor?: string;
}

export default function AppScreen({
  children,
  header,
  headerBackgroundColor,
  headerContainerStyle,
  scrollable = false,
  edges = ["top", "bottom"],
  style,
  contentContainerStyle,
  refreshControl,
  backgroundColor = colors.background.DEFAULT,
  footer,
}: AppScreenProps) {
  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView
        edges={["top"]}
        style={{ backgroundColor: headerBackgroundColor ?? "#F8F9F7" }}
      />

      <SafeAreaView
        edges={edges}
        style={[
          {
            flex: 1,
            backgroundColor,
          },
          style,
        ]}
      >
        {header && (
          <View
            style={[
              headerContainerStyle,
              headerBackgroundColor
                ? { backgroundColor: headerBackgroundColor }
                : undefined,
            ]}
          >
            {header}
          </View>
        )}

        {scrollable ? (
          <KeyboardAwareScrollView
            bottomOffset={spacing.s13}
            contentContainerStyle={[{ flexGrow: 1 }, contentContainerStyle]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            refreshControl={refreshControl}
          >
            {children}
          </KeyboardAwareScrollView>
        ) : (
          children
        )}

        {footer && <View>{footer}</View>}
      </SafeAreaView>
    </View>
  );
}
