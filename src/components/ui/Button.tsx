import { colors } from "@/theme";
import type { ReactNode } from "react";
import type { PressableProps } from "react-native";
import { ActivityIndicator, Pressable, Text } from "react-native";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "inverted"
  | "outlined"
  | "error";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<PressableProps, "children" | "disabled"> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
}
const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-primary",
  secondary: "bg-white border border-primary",
  inverted: "bg-white",
  outlined: "bg-transparent border border-primary",
  error: "bg-red-50 border border-red-200",
};
const textStyles: Record<ButtonVariant, string> = {
  primary: "text-white",
  secondary: "text-primary",
  inverted: "text-primary",
  outlined: "text-primary",
  error: "text-red-600",
};

const indicatorColors: Record<ButtonVariant, string> = {
  primary: colors.text.inverse,
  secondary: colors.primary.DEFAULT,
  inverted: colors.primary.DEFAULT,
  outlined: colors.primary.DEFAULT,
  error: "#DC2626",
};
const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-12 px-4",
  md: "h-12 px-5",
  lg: "h-12 px-6",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  fullWidth = false,
  icon,
  ...pressableProps
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      {...pressableProps}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{
        disabled: isDisabled,
        busy: loading,
      }}
      className={`
        flex-row items-center justify-center gap-2 rounded-full
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${fullWidth ? "w-full" : "self-start"}
        ${isDisabled ? "opacity-50" : "active:opacity-80"}
      `}
    >
      {loading && (
        <ActivityIndicator size="small" color={indicatorColors[variant]} />
      )}

      {icon}

      <Text
        className={`
          ${textStyles[variant]}
          font-inter-semibold text-sm leading-5
        `}
      >
        {children}
      </Text>
    </Pressable>
  );
}
