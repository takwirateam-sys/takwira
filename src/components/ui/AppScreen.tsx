import { colors } from "@/theme";
import type { ReactNode } from "react";
import {
    View,
    type ScrollViewProps,
    type StyleProp,
    type ViewStyle
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

interface AppScreenProps {
  children: ReactNode;
  header?: ReactNode;
  headerContainerStyle?: StyleProp<ViewStyle>;
  scrollable?: boolean;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: ScrollViewProps["contentContainerStyle"];
  backgroundColor?: string;
}

export default function AppScreen({
  children,
  header,
  headerContainerStyle,
  scrollable = false,
  edges = ["top", "bottom"],
  style,
  contentContainerStyle,
  backgroundColor = colors.background.DEFAULT,
}: AppScreenProps) {
  return (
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
      {header && <View style={headerContainerStyle}>{header}</View>}

      {scrollable ? (
        <KeyboardAwareScrollView
          bottomOffset={24}
          contentContainerStyle={[{ flexGrow: 1 }, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          {children}
        </KeyboardAwareScrollView>
      ) : (
        children
      )}
    </SafeAreaView>
  );
}
