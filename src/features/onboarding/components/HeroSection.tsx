import { useTranslation } from "react-i18next";
import { Image, StyleSheet, View, useWindowDimensions } from "react-native";

import { AppRow, AppText } from "@/components/ui";
import { colors, spacing } from "@/theme";

export default function HeroSection() {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();

  const imageWidth = width - 32;
  const imageHeight = imageWidth * (768 / 1376);

  return (
    <View
      style={{
        width: imageWidth,
        height: imageHeight,
        alignSelf: "center",
        overflow: "hidden",
        borderRadius: 24,
      }}
    >
      <Image
        source={require("@/assets/images/takwira-hero-football.png")}
        resizeMode="contain"
        style={{
          width: imageWidth,
          height: imageHeight,
        }}
      />

      <View style={StyleSheet.absoluteFill}>
        <View className="flex-1 justify-end">
          <AppRow
            justify="space-between"
            gap={spacing.s7}
            className="px-3 pb-3"
          >
            {/* Badge joueurs réduit */}
            <AppRow
              gap={spacing.s5}
              align="center"
              className="rounded-full bg-white px-2 py-1"
            >
              <AppRow gap={0}>
                {["A", "K", "Y"].map((initial, index) => (
                  <View
                    key={initial}
                    className={`h-6 w-6 items-center justify-center rounded-full border-2 border-white ${
                      index === 0
                        ? "bg-primary"
                        : index === 1
                          ? "bg-secondary"
                          : "bg-tertiary"
                    }`}
                    style={{
                      marginStart: index === 0 ? 0 : -spacing.s6,
                    }}
                  >
                    <AppText variant="label-sm" color={colors.text.inverse}>
                      {initial}
                    </AppText>
                  </View>
                ))}
              </AppRow>

              <AppText variant="label-sm" color={colors.text.primary}>
                {t("home.activePlayers")}
              </AppText>
            </AppRow>

            {/* Badge formats inchangé */}
            <View className="rounded-full bg-primary px-3 py-2">
              <AppText variant="label-sm" color={colors.text.inverse}>
                {t("home.matchFormats")}
              </AppText>
            </View>
          </AppRow>
        </View>
      </View>
    </View>
  );
}
