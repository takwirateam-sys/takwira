import { Ionicons } from "@expo/vector-icons";
import i18n from "i18next";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { AppRow, AppText, Card } from "@/components/ui";
import type { Match } from "@/features/matches/types/match.types";
import { colors, spacing } from "@/theme";

type MatchCardMode = "available" | "upcoming" | "history";

interface MatchCardProps {
  match: Match;
  onPress?: (match: Match) => void;
  mode?: MatchCardMode;
  isReserved?: boolean;
}

export default function MatchCard({
  match,
  onPress,
  mode = "available",
  isReserved = false,
}: MatchCardProps) {
  const { t } = useTranslation();

  const matchTitle = i18n.resolvedLanguage?.startsWith("ar")
    ? match.title_ar || match.title_fr
    : match.title_fr || match.title_ar;

  const isFull = match.status === "full";
  const isUpcoming = mode === "upcoming";
  const isHistory = mode === "history";

  const isMatchReserved = isReserved || Boolean(match.isReserved);

  const progress =
    match.capacity > 0
      ? Math.min((match.players / match.capacity) * 100, 100)
      : 0;

  const actionLabels = {
    join: "matches.join",
    waitlist: "matches.waitlist",
  } as const;

  const actionIcons = {
    join: "add",
    waitlist: "hourglass",
  } as const;

  const action = match.action ?? (isFull ? undefined : "join");

  const isRegistrationClosed =
    !isUpcoming && !isMatchReserved && isFull && !action;

  console.log("organizer match card", match.organizer);
  const showWaitlistCount = isFull && match.waitlistCapacity > 0;

  // Historical card
  if (isHistory) {
    return (
      <Card variant="elevated" padding="md" className={`gap-${spacing.s4}`}>
        <AppRow justify="space-between" align="center" gap={spacing.s3}>
          <AppRow className="flex-1" align="center" gap={spacing.s3}>
            <View
              className="h-16 w-16 items-center justify-center rounded-2xl"
              style={{ backgroundColor: colors.background.subtle }}
            >
              <Ionicons
                name="football-outline"
                size={27}
                color={colors.text.secondary}
              />
            </View>

            <View className="flex-1 gap-1">
              <AppText variant="label-lg" color={colors.text.primary}>
                {matchTitle}
              </AppText>

              <AppRow gap={spacing.s1}>
                <Ionicons
                  name="location-outline"
                  size={16}
                  color={colors.text.secondary}
                />
                <AppText variant="body-sm" color={colors.text.secondary}>
                  {match.venue}, {match.location}
                </AppText>
              </AppRow>
            </View>
          </AppRow>

          <View style={{ alignItems: "flex-end", gap: spacing.s2 }}>
            <View
              className="flex-row items-center rounded-full px-3 py-1.5"
              style={{
                gap: spacing.s2,
                backgroundColor: colors.background.subtle,
              }}
            >
              <View
                className="rounded-full"
                style={{
                  height: 8,
                  width: 8,
                  backgroundColor: colors.text.secondary,
                }}
              />
              <AppText variant="label-md" color={colors.text.primary}>
                {t("matches.completed")}
              </AppText>
            </View>

            <AppRow align="center" gap={1}>
              <AppText variant="headline-sm" color={colors.text.primary}>
                {t("common.priceAmount", { amount: match.price })}
              </AppText>
              <AppText variant="body-sm" color={colors.text.secondary}>
                {t("matches.paid")}
              </AppText>
            </AppRow>
          </View>
        </AppRow>

        <AppRow
          className="rounded-xl px-3 py-3"
          style={{ backgroundColor: colors.background.subtle }}
          justify="space-between"
          align="center"
          gap={spacing.s2}
        >
          <AppRow align="center" gap={spacing.s3}>
            <Ionicons
              name="calendar-outline"
              size={19}
              color={colors.text.secondary}
            />
            <AppText variant="label-md" color={colors.text.primary}>
              {match.dateLabel} · {match.time}
            </AppText>
          </AppRow>

          <AppText variant="body-sm" color={colors.text.secondary}>
            {match.duration}
          </AppText>
        </AppRow>

        <View
          style={{ height: 1, backgroundColor: colors.background.subtle }}
        />

        <AppRow justify="space-between" align="center" gap={spacing.s2}>
          <AppRow className="flex-1" align="center" gap={spacing.s3}>
            <View
              className="h-9 w-9 items-center justify-center rounded-full"
              style={{ backgroundColor: colors.background.subtle }}
            >
              <Ionicons
                name="person-outline"
                size={17}
                color={colors.text.secondary}
              />
            </View>

            <AppText variant="label-md" color={colors.text.primary}>
              {match.organizer}
            </AppText>
          </AppRow>
        </AppRow>
      </Card>
    );
  }

  // Available and upcoming cards
  return (
    <Card variant="elevated" padding="md" className="gap-4">
      <AppRow justify="space-between" align="flex-start" gap={spacing.s3}>
        <AppRow className="flex-1" align="center" gap={spacing.s3}>
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-background">
            <Ionicons
              name="football-outline"
              size={27}
              color={colors.secondary.DEFAULT}
            />
          </View>

          <View className="flex-1 px-1">
            <AppText variant="label-lg" color={colors.text.primary}>
              {matchTitle}
            </AppText>

            <AppRow gap={spacing.s1}>
              <Ionicons
                name="location-outline"
                size={14}
                color={colors.text.secondary}
              />
              <AppText variant="body-sm" color={colors.text.secondary}>
                {match.venue}, {match.location}
              </AppText>
            </AppRow>
          </View>
        </AppRow>

        <View className="items-end gap-0.5">
          <AppText variant="headline-sm" color={colors.primary.DEFAULT}>
            {t("common.priceAmount", { amount: match.price })}
          </AppText>
          <AppText variant="body-sm" color={colors.text.secondary}>
            {t("matches.perPlayer")}
          </AppText>
        </View>
      </AppRow>

      {mode === "available" && match.reservationStatus === "waitlisted" && (
        <View className="flex-row items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">
          <Ionicons name="time-outline" size={17} color="#A16207" />
          <AppText variant="label-md" color="#854D0E">
            {t("matches.waitlistedStatus")}
          </AppText>
        </View>
      )}

      {isUpcoming && match.reservationStatus === "waitlisted" && (
        <View className="gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3">
          <AppRow align="center" justify="space-between" gap={spacing.s2}>
            <AppRow align="center" gap={spacing.s2}>
              <Ionicons name="time-outline" size={17} color="#A16207" />
              <AppText variant="label-md" color="#854D0E">
                {t("matches.waitlistedStatus")}
              </AppText>
            </AppRow>
            {typeof match.waitlistPosition === "number" &&
              typeof match.waitlistTotal === "number" && (
                <AppText variant="label-md" color="#854D0E">
                  {t("matches.waitlistPosition", {
                    position: match.waitlistPosition,
                    total: match.waitlistTotal,
                  })}
                </AppText>
              )}
          </AppRow>
          <AppText variant="body-sm" color="#854D0E">
            {t("matches.waitlistPromotionHint")}
          </AppText>
        </View>
      )}

      <AppRow
        className="rounded-xl bg-background px-3 py-3"
        justify="space-between"
        gap={spacing.s2}
      >
        <AppRow gap={spacing.s4}>
          <Ionicons
            name="calendar-outline"
            size={15}
            color={colors.primary.light}
          />
          <AppText variant="label-md" color={colors.primary.DEFAULT}>
            {match.dateLabel} · {match.time}
          </AppText>
        </AppRow>

        <AppText variant="body-sm" color={colors.text.secondary}>
          {match.duration}
        </AppText>
      </AppRow>

      <View className="gap-2">
        <AppRow justify="space-between">
          <AppRow gap={spacing.s4}>
            <View
              className={`h-1.5 w-1.5 rounded-full ${
                isFull ? "bg-status-error" : "bg-secondary"
              }`}
            />

            <AppText
              variant="label-md"
              color={isFull ? colors.status.error : colors.secondary.DEFAULT}
            >
              {t(isFull ? "matches.fullPlayers" : "matches.availablePlayers", {
                players: match.players,
                capacity: match.capacity,
              })}
            </AppText>
          </AppRow>

          <AppText
            variant="label-md"
            color={isFull ? colors.status.error : colors.secondary.DEFAULT}
          >
            {Math.round(progress)}%
          </AppText>
        </AppRow>

        <View className="h-1.5 overflow-hidden rounded-full bg-background-subtle">
          <View
            className={`h-full rounded-full ${
              isFull ? "bg-status-error" : "bg-secondary"
            }`}
            style={{ width: `${progress}%` }}
          />
        </View>

        {showWaitlistCount && (
          <AppRow align="center" gap={spacing.s1}>
            <Ionicons
              name="hourglass-outline"
              size={14}
              color={colors.text.secondary}
            />
            <AppText variant="body-sm" color={colors.text.secondary}>
              {t("matches.waitlistedPlayers", {
                count: match.waitlistedPlayers,
              })}
            </AppText>
          </AppRow>
        )}
      </View>

      <AppRow justify="space-between" gap={spacing.s2}>
        <AppRow className="flex-1" gap={spacing.s5}>
          <View className="h-8 w-8 items-center justify-center rounded-full bg-background">
            <Ionicons
              name="shield-outline"
              size={16}
              color={colors.text.secondary}
            />
          </View>

          <AppText variant="body-sm" color={colors.text.primary}>
            {match.organizer}
          </AppText>
        </AppRow>

        <Pressable
          onPress={() => onPress?.(match)}
          disabled={!onPress || isRegistrationClosed}
          className={`flex-row items-center gap-2 rounded-full px-4 py-3 ${
            isUpcoming
              ? "bg-primary"
              : isMatchReserved
                ? "bg-background-accent"
                : isRegistrationClosed
                  ? "bg-background-subtle"
                  : "bg-primary"
          }`}
        >
          <Ionicons
            name={
              isUpcoming && match.reservationStatus === "waitlisted"
                ? "information-circle-outline"
                : isUpcoming
                  ? "ticket-outline"
                : isMatchReserved
                  ? "checkmark-circle"
                  : isRegistrationClosed
                    ? "lock-closed-outline"
                    : action
                      ? actionIcons[action]
                      : "add"
            }
            size={16}
            color={
              isMatchReserved
                ? colors.secondary.dark
                : isRegistrationClosed
                  ? colors.text.secondary
                  : colors.text.inverse
            }
          />

          <AppText
            variant="label-md"
            color={
              isMatchReserved
                ? colors.secondary.dark
                : isRegistrationClosed
                  ? colors.text.secondary
                  : colors.text.inverse
            }
          >
            {isUpcoming && match.reservationStatus === "waitlisted"
              ? t("matches.viewDetails")
              : isUpcoming
                ? t("matches.viewTicket")
              : isMatchReserved
                ? t("matches.reserved")
                : isRegistrationClosed
                  ? t("matches.registrationClosed")
                  : action
                    ? t(actionLabels[action])
                    : t("matches.join")}
          </AppText>
        </Pressable>
      </AppRow>
    </Card>
  );
}
