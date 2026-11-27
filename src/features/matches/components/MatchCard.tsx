import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { AppRow, AppText, Card } from "@/components/ui";
import type { Match } from "@/features/matches/types/match.types";
import { colors, spacing } from "@/theme";

interface MatchCardProps {
  match: Match;
  onPress?: (match: Match) => void;
}

export default function MatchCard({ match, onPress }: MatchCardProps) {
  const { t } = useTranslation();

  const isFull = match.status === "full";
  const progress = Math.min((match.players / match.capacity) * 100, 100);

  const actionLabels = {
    reserve: "matches.reserve",
    join: "matches.join",
    waitlist: "matches.waitlist",
  } as const;

  const actionIcons = {
    reserve: "arrow-forward",
    join: "add",
    waitlist: "hourglass",
  } as const;

  const action = match.action ?? "reserve";

  return (
    <Card variant="elevated" padding="md" className="gap-4">
      {/* Match information */}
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
              {match.title}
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
            {match.price} DT
          </AppText>
          <AppText variant="body-sm" color={colors.text.secondary}>
            {t("matches.perPlayer")}
          </AppText>
        </View>
      </AppRow>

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

      {/* Players progress */}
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
      </View>

      {/* Organizer and action */}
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
          disabled={!onPress}
          className={`flex-row items-center gap-2 rounded-full px-4 py-3 ${
            isFull ? "bg-background-subtle" : "bg-primary"
          }`}
        >
          <Ionicons
            name={actionIcons[action]}
            size={16}
            color={isFull ? colors.status.error : colors.text.inverse}
          />
          <AppText
            variant="label-md"
            color={isFull ? colors.primary.DEFAULT : colors.text.inverse}
          >
            {t(actionLabels[action])}
          </AppText>
        </Pressable>
      </AppRow>
    </Card>
  );
}
