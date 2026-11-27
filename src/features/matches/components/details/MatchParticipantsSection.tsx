import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppText, Card } from "@/components/ui";
import type { MatchDetails } from "@/features/matches/types/match-details.types";
import { colors } from "@/theme";

interface MatchParticipantsSectionProps {
  match: MatchDetails;
}

export default function MatchParticipantsSection({
  match,
}: MatchParticipantsSectionProps) {
  const { t } = useTranslation();
  const remaining = Math.max(match.capacity - match.players, 0);

  return (
    <Card padding="md" className="gap-4">
      <View className="flex-row items-center justify-between">
        <AppText variant="headline-sm" color={colors.text.primary}>
          {t("matches.details.participants")}
        </AppText>
        <AppText variant="label-md" color={colors.secondary.DEFAULT}>
          {match.players}/{match.capacity}
        </AppText>
      </View>

      <View className="flex-row flex-wrap gap-3">
        {match.participants.map((participant) => (
          <View key={participant.id} className="items-center gap-1">
            <View className="h-11 w-11 items-center justify-center rounded-full bg-background-accent">
              <Ionicons
                name="person"
                size={21}
                color={colors.primary.DEFAULT}
              />
            </View>
            <AppText variant="body-sm">{participant.displayName}</AppText>
          </View>
        ))}
      </View>

      {remaining > 0 && (
        <AppText variant="body-sm" color={colors.text.secondary}>
          {remaining} {t("matches.details.spotsLeft")}
        </AppText>
      )}
    </Card>
  );
}
