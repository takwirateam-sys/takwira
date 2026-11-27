import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import AuthHeader from "@/features/onboarding/components/AuthHeader";
import HeroSection from "@/features/onboarding/components/HeroSection";
import {
  AppRow,
  AppScreen,
  AppText,
  Button,
  Card,
  Input,
} from "@/components/ui";
import { colors, spacing } from "@/theme";
import { useRouter } from "expo-router";
export default function PhoneEntryScreen() {
  const { t } = useTranslation();
  const [phone, setPhone] = useState("");
  const router = useRouter();
  const isPhoneValid = phone.length === 8;

  return (
    <AppScreen
      scrollable
      edges={["bottom"]}
      backgroundColor={colors.background.DEFAULT}
      header={<AuthHeader />}
      headerContainerStyle={{
        paddingHorizontal: spacing.s12,
        paddingTop: spacing.s9,
        paddingBottom: spacing.s7,
      }}
      contentContainerStyle={{
        gap: spacing.s14,
        paddingHorizontal: spacing.s12,
        paddingTop: spacing.s9,
        paddingBottom: spacing.s12,
      }}
    >
      <HeroSection />

      <View className="gap-2">
        <AppText variant="headline-lg">{t("auth.title")}</AppText>
        <AppText variant="body-md" color={colors.text.secondary}>
          {t("auth.description")}
        </AppText>
      </View>

      <Card variant="outlined" padding="lg" className="gap-4 border-border">
        <AppText variant="label-lg">{t("auth.phoneTitle")}</AppText>

        <AppRow gap={spacing.s9}>
          <View
            className="h-14 w-28 flex-row items-center justify-center gap-2 rounded-xl bg-background-subtle"
            style={{ direction: "ltr" }}
          >
            <Text className="text-xl">🇹🇳</Text>

            <Text className="font-inter-semibold text-base text-text-primary">
              +216
            </Text>
          </View>

          <Input
            direction="ltr"
            containerClassName="flex-1"
            placeholder={t("auth.phonePlaceholder")}
            keyboardType="number-pad"
            maxLength={8}
            value={phone}
            onChangeText={(value) => {
              setPhone(value.replace(/\D/g, "").slice(0, 8));
            }}
          />
        </AppRow>

        <AppRow gap={spacing.s7}>
          <View className="h-6 w-6 items-center justify-center rounded-full bg-secondary">
            <Text className="font-inter-semibold text-xs text-white">✓</Text>
          </View>

          <AppText
            variant="body-sm"
            color={colors.text.secondary}
            style={{ flex: 1 }}
          >
            {t("auth.smsInfo")}
          </AppText>
        </AppRow>
      </Card>

      <View className="gap-5">
        <Button
          fullWidth
          size="lg"
          disabled={!isPhoneValid}
          onPress={() => {
            router.push({
              pathname: "/verify-phone",
              params: { phone },
            });
          }}
        >
          {t("auth.continue")}
        </Button>

        <AppText
          variant="body-sm"
          align="center"
          color={colors.text.secondary}
          style={{ paddingHorizontal: spacing.s9, lineHeight: 24 }}
        >
          {t("auth.legalPrefix")}{" "}
          <Text className="font-inter-semibold text-text-primary underline">
            {t("auth.terms")}
          </Text>{" "}
          {t("auth.legalAnd")}{" "}
          <Text className="font-inter-semibold text-text-primary underline">
            {t("auth.privacy")}
          </Text>
          .
        </AppText>
      </View>
    </AppScreen>
  );
}
