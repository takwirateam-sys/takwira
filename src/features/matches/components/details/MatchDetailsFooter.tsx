import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { AppText, Button } from "@/components/ui";
import type { MatchDetails } from "@/features/matches/types/match-details.types";
import { colors } from "@/theme";

type ReservationStatus = "confirmed" | "waitlisted" | null;

interface MatchDetailsFooterProps {
  match: MatchDetails;
  onReserve: () => void;
  onViewTicket: () => void;
  onLeaveWaitlist: () => void;
  reservationStatus?: ReservationStatus;
  loading?: boolean;
  leaveLoading?: boolean;
}

export default function MatchDetailsFooter({
  match,
  onReserve,
  onViewTicket,
  onLeaveWaitlist,
  reservationStatus = null,
  loading = false,
  leaveLoading = false,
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
    : isRegistrationClosed
      ? t("matches.registrationClosed")
      : isWaitlistAction
        ? t("matches.waitlist")
        : t("matches.details.reserve");

  const isDisabled =
    loading ||
    isRegistrationClosed ||
    (!isConfirmed && !match.action);

  if (isWaitlisted) {
    return (
      <View className="border-t border-border bg-background-surface px-5 pt-4 pb-9">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: leaveLoading }}
          disabled={leaveLoading}
          onPress={onLeaveWaitlist}
          className="min-h-12 items-center justify-center rounded-full border border-red-200 bg-red-50 px-4"
        >
          <AppText variant="label-md" color={colors.status?.danger ?? "#C62828"}>
            {leaveLoading
              ? t("reservations.leavingWaitlist")
              : t("reservations.leaveWaitlist")}
          </AppText>
        </Pressable>
      </View>
    );
  }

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
