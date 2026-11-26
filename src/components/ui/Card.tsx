import { colors } from "@/theme";
import type { ReactNode } from "react";
import { View, type ViewProps, type ViewStyle } from "react-native";

type CardVariant = "default" | "outlined" | "elevated";

interface CardProps extends ViewProps {
  children: ReactNode;
  variant?: CardVariant;
  padding?: "none" | "sm" | "md" | "lg";
}

const variantStyles: Record<CardVariant, string> = {
  default: "bg-background-surface",
  outlined: "bg-background-surface border border-border",
  elevated: "bg-background-surface border border-border",
};

const paddingStyles = {
  none: "p-0",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
};

const elevatedStyle: ViewStyle = {
  shadowColor: colors.primary.DEFAULT,
  shadowOffset: {
    width: 0,
    height: 4,
  },
  shadowOpacity: 0.06,
  shadowRadius: 12,
  elevation: 2,
};

export default function Card({
  children,
  variant = "default",
  padding = "md",
  className = "",
  style,
  ...viewProps
}: CardProps) {
  return (
    <View
      {...viewProps}
      style={[variant === "elevated" ? elevatedStyle : undefined, style]}
      className={`
        rounded-2xl
        ${variantStyles[variant]}
        ${paddingStyles[padding]}
        ${className}
      `}
    >
      {children}
    </View>
  );
}
