import { useTranslation } from "react-i18next";
import { Image } from "react-native";

import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { AppRow, AppText } from "@/components/ui";
import { colors } from "@/theme";

export default function AuthHeader() {
  const { t, i18n } = useTranslation();
  const appName = i18n.resolvedLanguage?.startsWith("ar")
    ? "تكويرة"
    : "TAKWIRA";
  return (
    <AppRow align="center" justify="space-between" gap={8}>
      <AppRow align="center" gap={10}>
        <Image
          source={require("../../../assets/images/takwira-logo.png")}
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
          }}
          resizeMode="contain"
        />

        <AppText
          variant="headline-lg"
          color={colors.primary.DEFAULT}
          style={{ letterSpacing: 0.3 }}
        >
          {appName}
        </AppText>
      </AppRow>

      <AppRow align="center" gap={8}>
        <LanguageSwitcher />
      </AppRow>
    </AppRow>
  );
}
