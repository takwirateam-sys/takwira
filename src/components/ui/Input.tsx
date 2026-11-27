import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { TextInput, View, type TextInputProps } from "react-native";

import AppText from "@/components/ui/AppText";
import {
    getWritingDirection,
    isRTL,
    type WritingDirection,
} from "@/i18n/direction";
import { colors, spacing } from "@/theme";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftElement?: ReactNode;
  rightElement?: ReactNode;
  containerClassName?: string;
  direction?: "auto" | WritingDirection;
}

export default function Input({
  label,
  error,
  helperText,
  leftElement,
  rightElement,
  containerClassName = "w-full",
  editable = true,
  direction = "auto",
  style,
  ...textInputProps
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const { i18n } = useTranslation();

  const language = i18n.resolvedLanguage || i18n.language;

  const rtl = direction === "auto" ? isRTL(language) : direction === "rtl";

  const writingDirection: WritingDirection =
    direction === "auto" ? getWritingDirection(language) : direction;

  const hasError = Boolean(error);

  return (
    <View className={`${containerClassName} gap-2`}>
      {label && <AppText variant="label-lg">{label}</AppText>}

      <View
        className="h-12 flex-row items-center rounded-lg border bg-white px-3"
        style={{
          flexDirection: rtl ? "row-reverse" : "row",
          borderColor: hasError
            ? colors.status.error
            : isFocused
              ? colors.secondary.DEFAULT
              : colors.input.border,
          borderWidth: isFocused ? 1.5 : 1,
          opacity: editable ? 1 : 0.6,
        }}
      >
        {leftElement && (
          <View style={{ marginEnd: spacing.s9 }}>{leftElement}</View>
        )}

        <TextInput
          {...textInputProps}
          editable={editable}
          onFocus={(event) => {
            setIsFocused(true);
            textInputProps.onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            textInputProps.onBlur?.(event);
          }}
          placeholderTextColor={colors.text.secondary}
          allowFontScaling={false}
          className="flex-1 p-0 text-base text-text-primary"
          style={[
            {
              textAlign: rtl ? "right" : "left",
              textAlignVertical: "center",
              writingDirection,
              fontFamily: "Inter_400Regular",
              fontSize: 16,
              lineHeight: 20,
              includeFontPadding: false,
              height: 24,
              padding: 0,
            },
            style,
          ]}
        />

        {rightElement && (
          <View style={{ marginStart: spacing.s9 }}>{rightElement}</View>
        )}
      </View>

      {error ? (
        <AppText variant="body-sm" color={colors.status.error}>
          {error}
        </AppText>
      ) : helperText ? (
        <AppText variant="body-sm" color={colors.text.secondary}>
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}
