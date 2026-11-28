import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppText, Card } from "@/components/ui";
import type { MatchDetails } from "@/features/matches/types/match-details.types";
import { colors } from "@/theme";

import {
  matchDetailsIconContainerClassName,
  matchDetailsIconSize,
} from "./match-details.styles";

interface MatchDetailsInfoProps {
  match: MatchDetails;
}

export default function MatchDetailsInfo({ match }: MatchDetailsInfoProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-3">
      <View className="flex-row gap-3">
        <Card padding="md" className="flex-1 flex-row items-center gap-3">
          <View className={matchDetailsIconContainerClassName}>
            <Ionicons
              name="calendar-outline"
              size={matchDetailsIconSize}
              color={colors.primary.light}
            />
          </View>
          <View className="flex-1">
            <AppText variant="body-sm" color={colors.text.secondary}>
              {t("matches.details.date")}
            </AppText>
            <AppText variant="label-lg">{match.dateLabel}</AppText>
          </View>
        </Card>

        <Card padding="md" className="flex-1 flex-row items-center gap-3">
          <View className={matchDetailsIconContainerClassName}>
            <Ionicons
              name="time-outline"
              size={matchDetailsIconSize}
              color={colors.primary.light}
            />
          </View>
          <View className="flex-1 gap-0.5">
            <AppText variant="body-sm" color={colors.text.secondary}>
              {t("matches.details.time")}
            </AppText>
            <AppText variant="label-lg">
              {match.startTime} – {match.endTime}
            </AppText>
          </View>
        </Card>
      </View>

      <Card padding="md" className="flex-row items-center gap-3">
        <View className={matchDetailsIconContainerClassName}>
          <Ionicons
            name="cash-outline"
            size={matchDetailsIconSize}
            color={colors.primary.light}
          />
        </View>
        <View className="flex-1 gap-0.5">
          <AppText variant="body-sm" color={colors.text.secondary}>
            {t("matches.details.price")}
          </AppText>
          <AppText variant="headline-sm" color={colors.secondary.DEFAULT}>
            {t("common.priceAmount", { amount: match.price })}
          </AppText>
          <AppText variant="body-sm" color={colors.text.secondary}>
            {t("matches.details.paymentOnSite")}
          </AppText>
        </View>
      </Card>
    </View>
  );
}
