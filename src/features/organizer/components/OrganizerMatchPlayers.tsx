import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Image, View } from "react-native";

import { AppText, Card } from "@/components/ui";
import type { OrganizerMatchPlayer } from "@/features/organizer/types/organizer-match-details.types";
import { colors } from "@/theme";

interface Props {
  players: OrganizerMatchPlayer[];
}

export default function OrganizerMatchPlayers({ players }: Props) {
  const { t } = useTranslation();

  return (
    <Card padding="md" className="gap-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 gap-1">
          <AppText variant="headline-sm" color={colors.text.primary}>
            {t("organizer.details.registeredPlayers")}
          </AppText>
          <AppText variant="body-sm" color={colors.text.secondary}>
            {t("organizer.details.confirmedReservations")}
          </AppText>
        </View>

        <View className="h-11 min-w-11 items-center justify-center rounded-full bg-background-accent px-3">
          <AppText variant="headline-sm" color={colors.primary.DEFAULT}>
            {players.length}
          </AppText>
        </View>
      </View>

      {players.length === 0 ? (
        <View className="items-center gap-3 rounded-xl bg-background-accent px-4 py-7">
          <Ionicons
            name="people-outline"
            size={32}
            color={colors.text.secondary}
          />
          <AppText
            variant="body-md"
            color={colors.text.secondary}
            className="text-center"
          >
            {t("organizer.details.noPlayers")}
          </AppText>
        </View>
      ) : (
        <View className="gap-3">
          {players.map((player) => (
            <View
              key={player.reservationId}
              className="flex-row items-center gap-3"
            >
              <View className="h-12 w-12 overflow-hidden rounded-full bg-background-accent">
                {player.avatarUrl ? (
                  <Image
                    source={{ uri: player.avatarUrl }}
                    className="h-full w-full"
                    resizeMode="cover"
                  />
                ) : (
                  <View className="h-full w-full items-center justify-center">
                    <Ionicons
                      name="person-outline"
                      size={22}
                      color={colors.primary.DEFAULT}
                    />
                  </View>
                )}
              </View>

              <View className="flex-1 gap-1">
                <AppText variant="label-md" color={colors.text.primary}>
                  {player.fullName}
                </AppText>

                {player.position ? (
                  <AppText variant="body-sm" color={colors.text.secondary}>
                    {t(`profile.positions.${player.position}`, {
                      defaultValue: player.position,
                    })}
                  </AppText>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}
