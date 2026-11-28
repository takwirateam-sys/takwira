import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppText, Button } from "@/components/ui";
import type { MatchDetails } from "@/features/matches/types/match-details.types";
import { colors } from "@/theme";

interface MatchDetailsFooterProps {
  match: MatchDetails;
  onReserve: () => void;
  onViewTicket: () => void;
  isReserved?: boolean;
  loading?: boolean;
}

export default function MatchDetailsFooter({
  match,
  onReserve,
  onViewTicket,
  isReserved = false,
  loading = false,
}: MatchDetailsFooterProps) {
  const { t } = useTranslation();
  const isFull = match.players >= match.capacity;

  const handlePress = isReserved && !loading ? onViewTicket : onReserve;

  return (
    <View className="flex-row items-center gap-4 border-t border-border bg-background-surface px-5 pt-4 pb-9">
      {!isReserved && (
        <View className="flex-1 gap-1">
          <AppText variant="body-sm" color={colors.text.secondary}>
            {t("matches.details.pricePerPlayer")}
          </AppText>

          <AppText variant="headline-md" color={colors.primary.DEFAULT}>
            {t("common.priceAmount", { amount: match.price })}
          </AppText>
        </View>
      )}

      <View className="flex-1">
        <Button
          onPress={handlePress}
          disabled={!isReserved && isFull}
          loading={loading}
          fullWidth
        >
          {isReserved && !loading
            ? t("matches.viewTicket")
            : isFull
              ? t("matches.details.matchFull")
              : t("matches.details.reserve")}
        </Button>
      </View>
    </View>
  );
}
