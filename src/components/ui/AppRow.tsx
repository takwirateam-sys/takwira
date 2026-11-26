import { useTranslation } from "react-i18next";
import { View, type ViewProps } from "react-native";

import { getFlexDirection } from "@/i18n/direction";

interface AppRowProps extends ViewProps {
  children: React.ReactNode;
  reverse?: boolean;
  gap?: number;
  align?: "flex-start" | "center" | "flex-end" | "stretch";
  justify?: "flex-start" | "center" | "flex-end" | "space-between";
}

export default function AppRow({
  children,
  reverse = false,
  gap = 0,
  align = "center",
  justify = "flex-start",
  style,
  ...props
}: AppRowProps) {
  const { i18n } = useTranslation();

  const language = i18n.resolvedLanguage || i18n.language;
  const direction = getFlexDirection(language);

  const flexDirection = reverse
    ? direction === "row"
      ? "row-reverse"
      : "row"
    : direction;

  return (
    <View
      {...props}
      style={[
        {
          flexDirection,
          alignItems: align,
          justifyContent: justify,
          gap,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
