import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppText, Button } from "@/components/ui";
import type { MatchDetails } from "@/features/matches/types/match-details.types";
import { colors } from "@/theme";

interface MatchDetailsFooterProps {
  match: MatchDetails;
  onReserve: () => void;
  loading?: boolean;
}

export default function MatchDetailsFooter({
  match,
  onReserve,
  loading = false,
}: MatchDetailsFooterProps) {
  const { t } = useTranslation();
  const isFull = match.players >= match.capacity;

  return (
    <View className="flex-row items-center gap-4 border-t border-border bg-background-surface px-5 pt-4 pb-9">
      <View className="flex-1 gap-1">
        <AppText variant="body-sm" color={colors.text.secondary}>
          {t("matches.details.pricePerPlayer")}
        </AppText>

        <AppText variant="headline-md" color={colors.primary.DEFAULT}>
          {match.price} TND
        </AppText>
      </View>

      <View className="flex-1">
        <Button
          onPress={onReserve}
          disabled={isFull}
          loading={loading}
          fullWidth
        >
          {isFull
            ? t("matches.details.matchFull")
            : t("matches.details.reserve")}
        </Button>
      </View>
    </View>
  );
}
