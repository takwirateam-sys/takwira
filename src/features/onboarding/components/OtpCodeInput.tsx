import { Ionicons } from "@expo/vector-icons";
import {
  type ComponentRef,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { colors } from "@/theme";

const DEFAULT_COOLDOWN_SECONDS = 5 * 60;
const FILLED_BORDER_COLOR = "rgba(25, 166, 106, 0.35)";

function formatTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

interface ResendCountdownProps {
  cooldownSeconds: number;
  onResend: () => Promise<boolean>;
  resendLabel: string;
  countdownPrefix: string;
  disabled: boolean;
}

const ResendCountdown = memo(function ResendCountdown({
  cooldownSeconds,
  onResend,
  resendLabel,
  countdownPrefix,
  disabled,
}: ResendCountdownProps) {
  const [secondsLeft, setSecondsLeft] = useState(cooldownSeconds);
  const [isSending, setIsSending] = useState(false);
  const sendingRef = useRef(false);

  useEffect(() => {
    setSecondsLeft(cooldownSeconds);
  }, [cooldownSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft]);

  const isLocked = secondsLeft > 0;

  const handlePress = useCallback(async () => {
    if (isLocked || disabled || sendingRef.current) return;
    sendingRef.current = true;
    setIsSending(true);
    try {
      if (await onResend()) {
        setSecondsLeft(cooldownSeconds);
      }
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  }, [cooldownSeconds, disabled, isLocked, onResend]);

  return (
    <Pressable
      onPress={handlePress}
      disabled={isLocked || disabled || isSending}
      className="mt-5 flex-row items-center justify-center gap-2 py-1 active:opacity-70"
      style={{ opacity: isLocked || disabled || isSending ? 0.55 : 1 }}
    >
      <Ionicons name="time-outline" size={18} color={colors.primary.DEFAULT} />
      <Text className="font-jakarta-semibold text-base text-primary">
        {isLocked
          ? `${countdownPrefix} ${formatTime(secondsLeft)}`
          : resendLabel}
      </Text>
    </Pressable>
  );
});

interface OtpCodeInputProps {
  length?: number;
  value: string;
  onChange: (code: string) => void;
  onResend?: () => Promise<boolean>;
  resendLabel?: string;
  countdownPrefix?: string;
  cooldownSeconds?: number;
  disabled?: boolean;
}

export const OtpCodeInput = memo(function OtpCodeInput({
  length = 4,
  value,
  onChange,
  onResend,
  resendLabel = "Renvoyer le code",
  countdownPrefix = "Renvoyer dans",
  cooldownSeconds = DEFAULT_COOLDOWN_SECONDS,
  disabled = false,
}: OtpCodeInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput> | null>(null);

  const handlePressBox = useCallback(() => {
    inputRef.current?.focus?.();
  }, []);

  const handleChangeText = useCallback(
    (text: string) => {
      const cleaned = text.replace(/\D/g, "").slice(0, length);
      onChange(cleaned);
    },
    [length, onChange],
  );

  return (
    <View
      className="rounded-3xl bg-background-surface px-4 py-6"
      style={{
        shadowColor: "#17221E",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.04,
        shadowRadius: 20,
        elevation: 2,
      }}
    >
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChangeText}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        editable={!disabled}
        caretHidden
        style={{
          position: "absolute",
          opacity: 0,
          width: 1,
          height: 1,
        }}
      />

      <View className="flex-row items-center justify-between gap-3">
        {Array.from({ length }, (_, index) => {
          const digit = value[index] ?? "";
          const isFilled = digit !== "";

          return (
            <Pressable
              key={index}
              onPress={handlePressBox}
              disabled={disabled}
              className="h-20 flex-1 items-center justify-center rounded-2xl bg-background"
              style={{
                borderWidth: isFilled ? 1.5 : 0,
                borderColor: isFilled ? FILLED_BORDER_COLOR : "transparent",
              }}
            >
              <Text className="font-jakarta-bold text-3xl text-text-primary">
                {digit}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {onResend && (
        <ResendCountdown
          cooldownSeconds={cooldownSeconds}
          onResend={onResend}
          resendLabel={resendLabel}
          countdownPrefix={countdownPrefix}
          disabled={disabled}
        />
      )}
    </View>
  );
});
