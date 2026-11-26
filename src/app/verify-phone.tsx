import AuthStepHeader from "@/components/auth/AuthStepHeader";
import { AppScreen, AppText } from "@/components/ui";
import { OtpCodeInput } from "@/components/ui/OtpCodeInput";
import { colors } from "@/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, View } from "react-native";

export default function VerifyPhoneScreen() {
  const { t } = useTranslation();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const router = useRouter();
  const [code, setCode] = useState("");

  const isCodeValid = code.length === 4;

  const handleCodeChange = (value: string) => {
    const cleanCode = value.replace(/\D/g, "").slice(0, 4);

    setCode(cleanCode);

    if (cleanCode === "0000") {
      router.push("/create-profile");
    }
  };

  const handleResend = () => {
    setCode("");
    Alert.alert(t("auth.resendTitle", { defaultValue: "Code renvoyé" }));
  };

  return (
    <AppScreen
      scrollable
      edges={["bottom"]}
      backgroundColor={colors.background.DEFAULT}
      header={<AuthStepHeader step={2} />}
      headerContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 8,
      }}
      contentContainerStyle={{
        flex: 1,
        gap: 28,
        paddingHorizontal: 20,
        paddingTop: 32,
        paddingBottom: 20,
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
        onResend={handleResend}
        resendLabel={t("auth.resendCode", { defaultValue: "Renvoyer le code" })}
      />
    </AppScreen>
  );
}
