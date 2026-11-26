import { useTranslation } from "react-i18next";
import { Text, type TextProps, type TextStyle } from "react-native";

import { getTextDirection, getWritingDirection } from "@/i18n/direction";

type AppTextVariant =
  | "display-lg"
  | "headline-lg"
  | "headline-md"
  | "headline-sm"
  | "body-lg"
  | "body-md"
  | "body-sm"
  | "label-lg"
  | "label-md"
  | "label-sm";

interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
  align?: "auto" | "left" | "right" | "center";
  children: React.ReactNode;
  color?: string;
}

const typography: Record<AppTextVariant, TextStyle> = {
  "display-lg": {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.64,
  },
  "headline-lg": {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.36,
  },
  "headline-md": {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  "headline-sm": {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.09,
  },
  "body-lg": {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    lineHeight: 24,
  },
  "body-md": {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 20,
  },
  "body-sm": {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.12,
  },
  "label-lg": {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.14,
  },
  "label-md": {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.24,
  },
  "label-sm": {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.33,
  },
};

export default function AppText({
  variant = "body-lg",
  align = "auto",
  color,
  style,
  children,
  ...props
}: AppTextProps) {
  const { i18n } = useTranslation();

  const language = i18n.resolvedLanguage || i18n.language;

  const textAlign = align === "auto" ? getTextDirection(language) : align;

  const writingDirection = getWritingDirection(language);

  return (
    <Text
      {...props}
      style={[
        typography[variant],
        {
          textAlign,
          writingDirection,
          color,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
