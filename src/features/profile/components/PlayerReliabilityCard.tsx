import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { AppText, Card } from "@/components/ui";
import type { PlayerReliability } from "@/features/profile/services/playerReliabilityService";
import { colors } from "@/theme";

type Props = {
  reliability?: PlayerReliability;
  isLoading: boolean;
  isError: boolean;
};

const GREEN = "#19A66A";
const FOREST = "#123D32";
const TRACK = "#E7EEE9";

function ScoreRing({ score }: { score: number }) {
  const size = 116;
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(100, score));

  return (
    <View className="items-center justify-center" style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={TRACK} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={GREEN}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress / 100)}
          rotation="-90"
          originX={size / 2}
          originY={size / 2}
        />
      </Svg>
      <AppText variant="headline-lg" color={FOREST}>{Math.round(score)}%</AppText>
    </View>
  );
}

export default function PlayerReliabilityCard({ reliability, isLoading, isError }: Props) {
  const { t, i18n } = useTranslation();
  const [infoVisible, setInfoVisible] = useState(false);
  const isArabic = i18n.resolvedLanguage?.startsWith("ar");
  const scoreAvailable = reliability?.reliabilityScore !== null && reliability?.reliabilityScore !== undefined;
  const progress = Math.min(reliability?.evaluatedMatches ?? 0, 3);

  return (
    <>
      <Card variant="elevated" padding="lg" className="gap-4">
        <View className={`items-center justify-between ${isArabic ? "flex-row-reverse" : "flex-row"}`}>
          <AppText variant="headline-sm" color={FOREST}>{t("profile.reliability.title")}</AppText>
          <Pressable
            onPress={() => setInfoVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={t("profile.reliability.infoAccessibility")}
            hitSlop={10}
            className="h-8 w-8 items-center justify-center rounded-full"
            style={{ backgroundColor: "#EEF5F0" }}
          >
            <Ionicons name="information-circle-outline" size={22} color={FOREST} />
          </Pressable>
        </View>

        {isLoading ? (
          <View className="py-3"><AppText color={colors.text.secondary}>…</AppText></View>
        ) : isError || !reliability ? (
          <AppText variant="body-sm" color={colors.text.secondary}>{t("common.errors.generic")}</AppText>
        ) : scoreAvailable ? (
          <>
            <View className={`items-center gap-3 ${isArabic ? "flex-row-reverse" : "flex-row"}`}>
              <ScoreRing score={reliability.reliabilityScore ?? 0} />
              <View className="flex-1 gap-1">
                <AppText variant="headline-sm" color={FOREST}>{t("profile.reliability.score")}</AppText>
                <AppText variant="body-sm" color={colors.text.secondary}>
                  {t("profile.reliability.evaluated", { count: reliability.evaluatedMatches })}
                </AppText>
              </View>
            </View>
            <View className="flex-row gap-2">
              <View className="flex-1 rounded-xl p-3" style={{ backgroundColor: "#F1F6F2" }}>
                <AppText variant="headline-sm" color={FOREST}>{reliability.presentCount}</AppText>
                <AppText variant="body-sm" color={colors.text.secondary}>{t("profile.reliability.present")}</AppText>
              </View>
              <View className="flex-1 rounded-xl p-3" style={{ backgroundColor: "#F1F6F2" }}>
                <AppText variant="headline-sm" color={FOREST}>{reliability.absentCount}</AppText>
                <AppText variant="body-sm" color={colors.text.secondary}>{t("profile.reliability.absent")}</AppText>
              </View>
              <View className="flex-1 rounded-xl p-3" style={{ backgroundColor: "#F1F6F2" }}>
                <AppText variant="headline-sm" color={FOREST}>{reliability.evaluatedMatches}</AppText>
                <AppText variant="body-sm" color={colors.text.secondary}>{t("profile.reliability.total")}</AppText>
              </View>
            </View>
          </>
        ) : (
          <View className="gap-3">
            <AppText variant="body-sm" color={FOREST}>{t("profile.reliability.startingMessage")}</AppText>
            <View className="flex-row gap-2">
              {[0, 1, 2].map((step) => (
                <View key={step} className="h-2 flex-1 rounded-full" style={{ backgroundColor: step < progress ? GREEN : TRACK }} />
              ))}
            </View>
            <AppText variant="label-md" color={FOREST}>
              {t("profile.reliability.progress", { count: progress, threshold: 3 })}
            </AppText>
          </View>
        )}
      </Card>

      <Modal visible={infoVisible} transparent animationType="slide" onRequestClose={() => setInfoVisible(false)}>
        <View className="flex-1 justify-end" style={{ backgroundColor: "rgba(9, 42, 34, 0.62)" }}>
          <Pressable className="flex-1" onPress={() => setInfoVisible(false)} accessibilityRole="button" accessibilityLabel={t("profile.reliability.closeInfo")} />
          <View
            className="rounded-t-3xl px-5 pt-3"
            style={{ backgroundColor: "#F9FAF8", paddingBottom: 28 }}
            accessibilityViewIsModal
          >
            <View className="mb-5 h-1 w-10 self-center rounded-full" style={{ backgroundColor: "#D6DED8" }} />
            <View className={`mb-5 items-center justify-between ${isArabic ? "flex-row-reverse" : "flex-row"}`}>
              <AppText variant="headline-sm" color={FOREST}>{t("profile.reliability.infoTitle")}</AppText>
              <Pressable onPress={() => setInfoVisible(false)} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("profile.reliability.closeInfo")}>
                <Ionicons name="close" size={22} color={FOREST} />
              </Pressable>
            </View>
            <View className="gap-4">
              <View className={`items-start gap-3 ${isArabic ? "flex-row-reverse" : "flex-row"}`}>
                <Ionicons name="checkmark-circle" size={22} color={GREEN} />
                <View className="flex-1 gap-1">
                  <AppText variant="label-lg" color={FOREST}>{t("profile.reliability.present")}</AppText>
                  <AppText variant="body-sm" color={colors.text.secondary}>{t("profile.reliability.presentDescription")}</AppText>
                </View>
              </View>
              <View className={`items-start gap-3 ${isArabic ? "flex-row-reverse" : "flex-row"}`}>
                <Ionicons name="close-circle" size={22} color="#C65B55" />
                <View className="flex-1 gap-1">
                  <AppText variant="label-lg" color={FOREST}>{t("profile.reliability.absent")}</AppText>
                  <AppText variant="body-sm" color={colors.text.secondary}>{t("profile.reliability.absentDescription")}</AppText>
                </View>
              </View>
              <View className={`items-start gap-3 ${isArabic ? "flex-row-reverse" : "flex-row"}`}>
                <Ionicons name="stats-chart-outline" size={22} color={GREEN} />
                <View className="flex-1 gap-1">
                  <AppText variant="label-lg" color={FOREST}>{t("profile.reliability.thresholdTitle")}</AppText>
                  <AppText variant="body-sm" color={colors.text.secondary}>{t("profile.reliability.thresholdDescription")}</AppText>
                </View>
              </View>
              <View className="rounded-xl p-3" style={{ backgroundColor: "#EEF5F0" }}>
                <AppText variant="body-sm" color={FOREST}>{t("profile.reliability.calculationNote")}</AppText>
              </View>
            </View>
            <Pressable
              onPress={() => setInfoVisible(false)}
              accessibilityRole="button"
              className="mt-6 items-center rounded-full px-4 py-4"
              style={{ backgroundColor: FOREST }}
            >
              <AppText variant="label-lg" color="#FFFFFF">{t("profile.reliability.gotIt")}</AppText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}
