import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Alert, Image, Pressable, View } from "react-native";

import { AppText, Card } from "@/components/ui";
import { useSetPlayerAttendance } from "@/features/organizer/hooks/useSetPlayerAttendance";
import type { OrganizerMatchPlayer } from "@/features/organizer/types/organizer-match-details.types";
import { colors } from "@/theme";

interface Props {
  players: OrganizerMatchPlayer[];
  matchId: string;
  organizerId: string;
  editable: boolean;
}

export default function OrganizerMatchPlayers({
  players,
  matchId,
  organizerId,
  editable,
}: Props) {
  const { t } = useTranslation();
  const attendanceMutation = useSetPlayerAttendance(matchId, organizerId);

  const presentCount = players.filter(
    (player) => player.attendanceStatus === "present",
  ).length;
  const absentCount = players.filter(
    (player) => player.attendanceStatus === "absent",
  ).length;
  const uncheckedCount = players.length - presentCount - absentCount;

  return (
    <Card padding="md" className="gap-4">
      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 gap-1">
            <AppText variant="headline-sm" color={colors.text.primary}>
              {t("organizer.details.registeredPlayers")}
            </AppText>
            <AppText variant="body-sm" color={colors.text.secondary}>
              {t("organizer.attendance.summary", {
                present: presentCount,
                absent: absentCount,
                unchecked: uncheckedCount,
              })}
            </AppText>
          </View>
          <View className="h-11 min-w-11 items-center justify-center rounded-full bg-background-accent px-3">
            <AppText variant="headline-sm" color={colors.primary.DEFAULT}>
              {players.length}
            </AppText>
          </View>
        </View>

        {uncheckedCount > 0 && editable ? (
          <View className="flex-row items-center gap-2 rounded-xl bg-amber-50 px-3 py-2">
            <Ionicons name="alert-circle-outline" size={18} color="#B45309" />
            <AppText variant="body-sm" color="#92400E" className="flex-1">
              {t("organizer.attendance.pending", { count: uncheckedCount })}
            </AppText>
          </View>
        ) : null}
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
        <View className="gap-4">
          {players.map((player) => {
            const isPresent = player.attendanceStatus === "present";
            const isAbsent = player.attendanceStatus === "absent";

            return (
              <View
                key={player.reservationId}
                className="gap-3 border-b border-border-subtle pb-3 last:border-b-0"
              >
                <View className="flex-row items-center gap-3">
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
                    <AppText
                      variant="body-sm"
                      color={
                        isPresent
                          ? "#15803D"
                          : isAbsent
                            ? "#B91C1C"
                            : colors.text.secondary
                      }
                    >
                      {isPresent
                        ? t("organizer.attendance.present")
                        : isAbsent
                          ? t("organizer.attendance.absent")
                          : t("organizer.attendance.notChecked")}
                      {player.attendanceMethod === "qr"
                        ? ` · ${t("organizer.attendance.byQr")}`
                        : player.attendanceMethod === "manual"
                          ? ` · ${t("organizer.attendance.manual")}`
                          : ""}
                    </AppText>
                  </View>
                </View>

                {editable ? (
                  <View className="flex-row gap-2 pl-1">
                    <Pressable
                      disabled={attendanceMutation.isPending || isPresent}
                      onPress={() =>
                        attendanceMutation.mutate(
                          {
                            playerId: player.id,
                            attendanceStatus: "present",
                          },
                          {
                            onError: () =>
                              Alert.alert(t("common.errors.generic")),
                          },
                        )
                      }
                      className={`flex-1 flex-row items-center justify-center gap-2 rounded-xl px-3 py-2.5 ${isPresent ? "bg-green-100" : "bg-background-accent"}`}
                    >
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={18}
                        color={isPresent ? "#15803D" : colors.text.secondary}
                      />
                      <AppText
                        variant="label-sm"
                        color={isPresent ? "#15803D" : colors.text.primary}
                      >
                        {t("organizer.attendance.markPresent")}
                      </AppText>
                    </Pressable>
                    <Pressable
                      disabled={attendanceMutation.isPending || isAbsent}
                      onPress={() =>
                        attendanceMutation.mutate(
                          {
                            playerId: player.id,
                            attendanceStatus: "absent",
                          },
                          {
                            onError: () =>
                              Alert.alert(t("common.errors.generic")),
                          },
                        )
                      }
                      className={`flex-1 flex-row items-center justify-center gap-2 rounded-xl px-3 py-2.5 ${isAbsent ? "bg-red-100" : "bg-background-accent"}`}
                    >
                      <Ionicons
                        name="close-circle-outline"
                        size={18}
                        color={isAbsent ? "#B91C1C" : colors.text.secondary}
                      />
                      <AppText
                        variant="label-sm"
                        color={isAbsent ? "#B91C1C" : colors.text.primary}
                      >
                        {t("organizer.attendance.markAbsent")}
                      </AppText>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
}
