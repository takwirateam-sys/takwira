import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppText, Button } from "@/components/ui";
import type { MatchDetails } from "@/features/matches/types/match-details.types";
import { colors } from "@/theme";

type ReservationStatus = "confirmed" | "waitlisted" | null;

interface MatchDetailsFooterProps {
  match: MatchDetails;
  onReserve: () => void;
  onViewTicket: () => void;
  reservationStatus?: ReservationStatus;
  loading?: boolean;
}

export default function MatchDetailsFooter({
  match,
  onReserve,
  onViewTicket,
  reservationStatus = null,
  loading = false,
}: MatchDetailsFooterProps) {
  const { t } = useTranslation();

  const isConfirmed = reservationStatus === "confirmed";
  const isWaitlisted = reservationStatus === "waitlisted";
  const hasReservation = Boolean(reservationStatus);

  const isRegistrationClosed = !hasReservation && !match.action;
  const isWaitlistAction = match.action === "waitlist";

  const handlePress = isConfirmed ? onViewTicket : onReserve;

  const buttonLabel = isConfirmed
    ? t("matches.viewTicket")
    : isWaitlisted
      ? t("matches.waitlistedStatus")
      : isRegistrationClosed
        ? t("matches.registrationClosed")
        : isWaitlistAction
          ? t("matches.waitlist")
          : t("matches.details.reserve");

  const isDisabled =
    loading ||
    isWaitlisted ||
    isRegistrationClosed ||
    (!isConfirmed && !match.action);

  return (
    <View className="flex-row items-center gap-4 border-t border-border bg-background-surface px-5 pt-4 pb-9">
      {!hasReservation && (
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
          disabled={isDisabled}
          loading={loading}
          fullWidth
        >
          {buttonLabel}
        </Button>
      </View>
    </View>
  );
}
