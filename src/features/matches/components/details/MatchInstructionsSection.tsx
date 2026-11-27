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

interface MatchInstructionsSectionProps {
  match: MatchDetails;
}

export default function MatchInstructionsSection({
  match,
}: MatchInstructionsSectionProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-3">
      <AppText variant="headline-sm" color={colors.text.primary}>
        {t("matches.details.instructions")}
      </AppText>

      {match.instructions.map((instruction) => (
        <Card key={instruction.id} padding="md" className="flex-row gap-3">
          <View className={matchDetailsIconContainerClassName}>
            <Ionicons
              name={instruction.icon}
              size={matchDetailsIconSize}
              color={colors.primary.DEFAULT}
            />
          </View>

          <View className="flex-1 gap-1">
            <AppText variant="label-lg">{t(instruction.titleKey)}</AppText>
            <AppText variant="body-sm" color={colors.text.secondary}>
              {t(instruction.descriptionKey)}
            </AppText>
          </View>
        </Card>
      ))}
    </View>
  );
}
