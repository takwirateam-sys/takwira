import { useTranslation } from "react-i18next";
import { Image } from "react-native";

import { AppRow, AppText } from "@/components/ui";
import { colors, spacing } from "@/theme";

interface AppBrandProps {
  logoSize?: number;
  textVariant?: "headline-md" | "headline-lg";
}

export default function AppBrand({
  logoSize = 48,
  textVariant = "headline-lg",
}: AppBrandProps) {
  const { i18n } = useTranslation();

  const appName = i18n.resolvedLanguage?.startsWith("ar")
    ? "تكويرة"
    : "TAKWIRA";

  return (
    <AppRow align="center" gap={spacing.s3}>
      <Image
        source={require("@/assets/images/takwira-logo.png")}
        style={{
          width: logoSize,
          height: logoSize,
          borderRadius: 12,
        }}
        resizeMode="contain"
        accessibilityLabel={appName}
      />

      <AppText
        variant={textVariant}
        color={colors.primary.DEFAULT}
        style={{ letterSpacing: 0.3 }}
      >
        {appName}
      </AppText>
    </AppRow>
  );
}
