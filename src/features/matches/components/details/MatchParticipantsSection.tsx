import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Image, View } from "react-native";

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
  const hasParticipants = match.participants.length > 0;
  const progress =
    match.capacity > 0 ? Math.min(match.players / match.capacity, 1) : 0;

  return (
    <Card padding="md" className="gap-4">
      {/* Header */}
      <View className="flex-row items-center justify-between">
        <View className="flex-1 gap-1">
          <AppText variant="headline-sm" color={colors.text.primary}>
            {t("matches.details.participants")}
          </AppText>

          <AppText variant="body-sm" color={colors.text.secondary}>
            {t("matches.details.playersCount", {
              current: match.players,
              capacity: match.capacity,
            })}
          </AppText>
        </View>

        <View className="h-11 w-11 items-center justify-center rounded-full bg-background-accent">
          <Ionicons name="people" size={21} color={colors.primary.DEFAULT} />
        </View>
      </View>

      {/* Progress bar */}
      <View className="h-2 overflow-hidden rounded-full bg-background-accent">
        <View
          className="h-full rounded-full bg-primary"
          style={{ width: `${progress * 100}%` }}
        />
      </View>

      {/* Participants list / Empty state */}
      {hasParticipants ? (
        <View className="flex-row flex-wrap gap-x-4 gap-y-4">
          {match.participants.map((participant) => (
            <View key={participant.id} className="w-[64px] items-center gap-2">
              <View className="h-14 w-14 overflow-hidden rounded-full border-2 border-background-accent">
                {participant.avatarUrl ? (
                  <Image
                    source={{ uri: participant.avatarUrl }}
                    className="h-full w-full"
                    resizeMode="cover"
                  />
                ) : (
                  <View className="h-full w-full items-center justify-center bg-background-accent">
                    <Ionicons
                      name="person"
                      size={24}
                      color={colors.primary.DEFAULT}
                    />
                  </View>
                )}
              </View>

              <AppText
                variant="body-sm"
                color={colors.text.primary}
                numberOfLines={1}
              >
                {participant.displayName}
              </AppText>
            </View>
          ))}
        </View>
      ) : (
        <View className="items-center rounded-2xl bg-background-accent px-5 py-6">
          <View className="mb-3 h-14 w-14 items-center justify-center rounded-full bg-background">
            <Ionicons
              name="football-outline"
              size={28}
              color={colors.primary.DEFAULT}
            />
          </View>

          <AppText
            variant="body-md"
            color={colors.text.primary}
            className="text-center"
          >
            {t("matches.details.noParticipants")}
          </AppText>
        </View>
      )}

      {/* Remaining spots */}
      {remaining > 0 && (
        <View className="flex-row items-center gap-2">
          <Ionicons
            name="ticket-outline"
            size={17}
            color={colors.secondary.DEFAULT}
          />

          <AppText variant="body-sm" color={colors.text.secondary}>
            {remaining} {t("matches.details.spotsLeft")}
          </AppText>
        </View>
      )}
      {match.waitlistedPlayers > 0 && (
        <View className="flex-row items-center gap-2">
          <Ionicons
            name="time-outline"
            size={17}
            color={colors.secondary.DEFAULT}
          />

          <AppText variant="body-sm" color={colors.text.secondary}>
            {t("matches.waitlistedPlayers", {
              count: match.waitlistedPlayers,
            })}
          </AppText>
        </View>
      )}
    </Card>
  );
}
