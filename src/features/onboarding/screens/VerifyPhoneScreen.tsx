import { AppScreen, AppText } from "@/components/ui";
import AuthStepHeader from "@/features/onboarding/components/AuthStepHeader";
import { OtpCodeInput } from "@/features/onboarding/components/OtpCodeInput";
import {
  sendPhoneCode,
  verifyPhoneCode,
} from "@/features/onboarding/services/phoneAuthService";
import {
  getMyProfile,
  isProfileComplete,
} from "@/features/profile/services/profileService";
import { colors, spacing } from "@/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, View } from "react-native";

export default function VerifyPhoneScreen() {
  const { t } = useTranslation();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const verifyingRef = useRef(false);
  const resendingRef = useRef(false);
  const isPhoneValid = typeof phone === "string" && /^\d{8}$/.test(phone);

  const handleCodeChange = async (value: string) => {
    if (verifyingRef.current || resendingRef.current) return;

    const cleanCode = value.replace(/\D/g, "").slice(0, 4);
    setCode(cleanCode);
    setErrorMessage("");

    if (cleanCode.length !== 4 || !isPhoneValid) return;

    verifyingRef.current = true;
    setIsVerifying(true);
    try {
      const user = await verifyPhoneCode(phone, cleanCode);
      const profile = await getMyProfile(user?.id);
      console.log("Profile:", profile);
      if (isProfileComplete(profile)) {
        router.replace("/(tabs)/home");
      } else {
        router.replace("/create-profile");
      }
    } catch {
      setErrorMessage(t("auth.verifyCodeError"));
    } finally {
      verifyingRef.current = false;
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (verifyingRef.current || resendingRef.current) return false;
    if (!isPhoneValid) {
      Alert.alert(t("auth.sendCodeErrorTitle"), t("auth.invalidPhone"));
      return false;
    }

    resendingRef.current = true;
    setIsResending(true);
    try {
      await sendPhoneCode(phone);

      setCode("");
      setErrorMessage("");
      Alert.alert(t("auth.resendTitle"), t("auth.resendSuccess"));
      return true;
    } catch {
      Alert.alert(t("auth.sendCodeErrorTitle"), t("auth.sendCodeError"));
      return false;
    } finally {
      resendingRef.current = false;
      setIsResending(false);
    }
  };

  return (
    <AppScreen
      scrollable
      edges={["bottom"]}
      backgroundColor={colors.background.DEFAULT}
      header={<AuthStepHeader step={2} />}
      headerContainerStyle={{
        paddingHorizontal: spacing.s12,
        paddingTop: spacing.s9,
        paddingBottom: spacing.s7,
      }}
      contentContainerStyle={{
        flex: 1,
        gap: spacing.s14,
        paddingHorizontal: spacing.s12,
        paddingTop: spacing.s15,
        paddingBottom: spacing.s12,
      }}
    >
      <View className="gap-2">
        <AppText variant="headline-lg">{t("auth.verifyTitle")}</AppText>

        <AppText variant="body-md" color={colors.text.secondary}>
          {t("auth.verifyDescription")}
        </AppText>

        <AppText variant="label-lg" color={colors.primary.DEFAULT}>
          +216 {phone}
        </AppText>
      </View>

      <OtpCodeInput
        length={4}
        value={code}
        onChange={handleCodeChange}
        onResend={isPhoneValid ? handleResend : undefined}
        resendLabel={t("auth.resendCode")}
        countdownPrefix={t("auth.resendCountdown")}
        disabled={isVerifying || isResending || !isPhoneValid}
      />
      {(!isPhoneValid || errorMessage) && (
        <AppText variant="body-sm" color={colors.status.error}>
          {!isPhoneValid ? t("auth.invalidPhone") : errorMessage}
        </AppText>
      )}
    </AppScreen>
  );
}
