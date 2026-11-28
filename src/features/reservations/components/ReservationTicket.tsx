import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import QRCode from "react-native-qrcode-svg";

import { AppText } from "@/components/ui";
import type { MatchDetails } from "@/features/matches/types/match-details.types";
import type { Reservation } from "@/features/reservations/services/reservations.service";
import { colors } from "@/theme";

interface ReservationTicketProps {
  match: MatchDetails;
  reservation: Reservation;
  playerName: string;
}

export default function ReservationTicket({
  match,
  reservation,
  playerName,
}: ReservationTicketProps) {
  const { t } = useTranslation();

  return (
    // Outer card: elevation applies to the complete ticket
    <View
      className="rounded-[24px] bg-background-surface"
      style={{
        shadowColor: colors.primary.dark,
        shadowOffset: { width: 0, height: 7 },
        shadowOpacity: 0.13,
        shadowRadius: 12,
        elevation: 6,
      }}
    >
      {/* Top gradient */}
      <View className="overflow-hidden rounded-t-[24px]">
        <LinearGradient
          colors={[
            colors.primary.DEFAULT,
            colors.secondary.dark,
            colors.secondary.light,
          ]}
          locations={[0, 0.55, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ height: 8 }}
        />
      </View>

      {/* White ticket body */}
      <View className="gap-4 px-4 pt-4 pb-5">
        {/* Format and reference */}
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-1 flex-row flex-wrap items-center gap-2">
            <View className="rounded-full bg-background-accent px-3 py-1">
              <AppText variant="label-md" color={colors.secondary.dark}>
                {match.format}
              </AppText>
            </View>
          </View>

          <View className="h-12 w-12 items-center justify-center rounded-full bg-background-subtle">
            <Ionicons name="ribbon" size={30} color={colors.secondary.dark} />
          </View>
        </View>

        {/* Match name */}
        <View className="gap-1">
          <AppText variant="headline-md" color={colors.text.primary}>
            {match.title}
          </AppText>

          <View className="flex-row items-center gap-2">
            <Ionicons
              name="location-outline"
              size={19}
              color={colors.secondary.dark}
            />
            <View className="flex-1">
              <AppText variant="body-md" color={colors.text.secondary}>
                {match.address}
              </AppText>
            </View>
          </View>
        </View>

        {/* Date and time panel */}
        <View className="flex-row rounded-2xl bg-background px-3 py-3">
          <View className="flex-1 flex-row items-center gap-2">
            <View className="h-10 w-10 items-center justify-center rounded-full bg-background-subtle">
              <Ionicons
                name="calendar"
                size={21}
                color={colors.primary.DEFAULT}
              />
            </View>
            <View className="flex-1 gap-0.5">
              <AppText variant="body-sm" color={colors.text.secondary}>
                {t("matches.details.date")}
              </AppText>
              <AppText variant="label-md" color={colors.text.primary}>
                {match.dateLabel}
              </AppText>
            </View>
          </View>

          <View className="flex-1 flex-row items-center gap-2">
            <View className="h-10 w-10 items-center justify-center rounded-full bg-background-subtle">
              <Ionicons
                name="time-outline"
                size={21}
                color={colors.primary.DEFAULT}
              />
            </View>
            <View className="flex-1 gap-0.5">
              <AppText variant="body-sm" color={colors.text.secondary}>
                {t("matches.details.time")}
              </AppText>
              <AppText variant="label-md" color={colors.text.primary}>
                {match.startTime} ({match.duration})
              </AppText>
            </View>
          </View>
        </View>

        {/* Player */}
        <View className="flex-row items-center justify-between gap-2">
          <AppText variant="body-md" color={colors.text.secondary}>
            {t("reservations.holder")}
          </AppText>

          <View className="flex-row items-center gap-1.5">
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={colors.secondary.dark}
            />
            <AppText variant="label-md" color={colors.text.primary}>
              {playerName}
            </AppText>
          </View>
        </View>

        {/* Scheduled end */}
        <View className="flex-row items-center justify-between gap-2">
          <AppText variant="body-md" color={colors.text.secondary}>
            {t("reservations.scheduledEnd")}
          </AppText>
          <AppText variant="label-md" color={colors.text.primary}>
            {match.endTime}
          </AppText>
        </View>

        {/* Price */}
        <View className="flex-row items-center justify-between gap-2">
          <AppText variant="body-md" color={colors.text.secondary}>
            {t("reservations.pricePerPlayer")}
          </AppText>

          <View className="items-end gap-0.5">
            <AppText variant="headline-md" color={colors.secondary.dark}>
              {t("common.priceAmount", {
                amount: reservation.price_millimes / 1000,
              })}
            </AppText>
            <AppText variant="body-sm" color={colors.text.secondary}>
              {t(
                match.paymentMethod === "online"
                  ? "matches.details.paymentOnline"
                  : "matches.details.paymentOnSite",
              )}
            </AppText>
          </View>
        </View>
      </View>
      <View className="bg-background-surface pb-1">
        {/* Detachable separator */}
        <View className="relative h-10 justify-center bg-background-surface">
          {/* Dashed line */}
          <View className="mx-7 border-b border-dashed border-border" />

          {/* Left semicircle */}
          <View className="absolute left-0 h-11 w-[22px] rounded-r-full bg-background" />

          {/* Right semicircle */}
          <View className="absolute right-0 h-11 w-[22px] rounded-l-full bg-background" />
        </View>
      </View>
      {/* QR area: same ticket, different background */}
      <View className="overflow-hidden rounded-b-[24px] bg-background px-4 pt-5 pb-7">
        <View className="items-center gap-2.5">
          {/* White QR container */}
          <View
            className="rounded-[18px] bg-background-surface p-4"
            style={{
              shadowColor: colors.primary.dark,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.07,
              shadowRadius: 5,
              elevation: 2,
            }}
          >
            <QRCode
              value={JSON.stringify({
                reference: reservation.reference,
                match: {
                  id: match.id,
                  title: match.title,
                  date: match.date,
                  startTime: match.startTime,
                  endTime: match.endTime,
                  venue: match.venue,
                  pitch: match.pitchName,
                  address: match.address,
                  format: match.format,
                },
                player: {
                  name: playerName,
                },
                reservation: {
                  price: reservation.price_millimes / 1000,
                  currency: "TND",
                  paymentMethod: match.paymentMethod,
                  status: reservation.status,
                },
              })}
              size={150}
              backgroundColor={colors.background.surface}
              enableLinearGradient
              linearGradient={[colors.primary.dark, colors.secondary.dark]}
            />
          </View>

          {/* Access pass */}
          <View className="flex-row items-center gap-2">
            <Ionicons
              name="qr-code-outline"
              size={21}
              color={colors.primary.DEFAULT}
            />
            <AppText variant="label-lg" color={colors.primary.DEFAULT}>
              {t("reservations.accessPass")}
            </AppText>
          </View>

          <AppText
            variant="body-md"
            color={colors.text.secondary}
            style={{ textAlign: "center" }}
          >
            {t("reservations.accessInstructions")}
          </AppText>
        </View>
      </View>
    </View>
  );
}
