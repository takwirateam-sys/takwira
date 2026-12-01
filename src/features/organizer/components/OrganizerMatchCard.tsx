import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppRow, AppText, Button, Card } from "@/components/ui";
import type { OrganizerMatch } from "@/features/organizer/types/organizer-match.types";
import { colors, spacing } from "@/theme";

interface Props {
  match: OrganizerMatch;
  onManage: (matchId: string) => void;
}

export default function OrganizerMatchCard({ match, onManage }: Props) {
  const { t, i18n } = useTranslation();
  const [now, setNow] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1_000);

    return () => clearInterval(interval);
  }, []);

  const start = new Date(match.startsAt).getTime();
  const end = new Date(match.endsAt).getTime();

  const isCompleted = match.status === "completed" || (now > 0 && now >= end);

  const isInProgress = !isCompleted && now > 0 && now >= start;

  const canManage = !isCompleted && now > 0 && now >= start - 30 * 60 * 1000;

  const isArabic = (i18n.resolvedLanguage || i18n.language).startsWith("ar");
  const matchTitle = isArabic ? match.titleAr || match.title : match.title;
  const dateLabel = isArabic
    ? new Date(match.startsAt).toLocaleDateString("ar-TN", {
        weekday: "long",
        day: "numeric",
        month: "short",
      })
    : match.dateLabel;

  const statusLabel = isCompleted
    ? t("organizer.status.completed")
    : isInProgress
      ? t("organizer.status.inProgress")
      : canManage
        ? t("organizer.status.reception")
        : t("organizer.status.upcoming");

  const statusColor = isCompleted
    ? colors.organizer.completed
    : isInProgress
      ? colors.organizer.inProgress
      : canManage
        ? colors.organizer.reception
        : colors.primary.DEFAULT;

  return (
    <Card variant="elevated" padding="md" className="gap-4">
      <AppRow justify="space-between" align="center">
        <View
          className="rounded-full px-3 py-1.5"
          style={{ backgroundColor: `${statusColor}15` }}
        >
          <AppText variant="label-sm" color={statusColor}>
            {statusLabel}
          </AppText>
        </View>

        <AppText variant="label-md" color={colors.text.secondary}>
          {match.format}
        </AppText>
      </AppRow>

      <View className="gap-2">
        <AppText variant="headline-sm" color={colors.text.primary}>
          {matchTitle}
        </AppText>

        <AppRow align="center" gap={spacing.s2}>
          <Ionicons
            name="location-outline"
            size={17}
            color={colors.text.secondary}
          />
          <AppText variant="body-sm" color={colors.text.secondary}>
            {match.venue} · {match.pitch}
          </AppText>
        </AppRow>

        {!!match.location && (
          <AppText variant="body-sm" color={colors.text.secondary}>
            {match.location}
          </AppText>
        )}
      </View>

      <View className="rounded-xl bg-background px-3 py-3">
        <AppRow justify="space-between" align="center">
          <AppRow align="center" gap={spacing.s2}>
            <Ionicons
              name="calendar-outline"
              size={17}
              color={colors.primary.DEFAULT}
            />
            <AppText variant="label-md" color={colors.text.primary}>
              {dateLabel}
            </AppText>
          </AppRow>

          <AppRow align="center" gap={spacing.s2}>
            <Ionicons
              name="time-outline"
              size={17}
              color={colors.primary.DEFAULT}
            />
            <AppText variant="label-md" color={colors.text.primary}>
              {match.time} - {match.endTime}
            </AppText>
          </AppRow>
        </AppRow>
      </View>

      <AppRow justify="space-between" align="center">
        <AppRow align="center" gap={spacing.s2}>
          <Ionicons
            name="people-outline"
            size={19}
            color={colors.text.secondary}
          />
          <AppText variant="label-md" color={colors.text.primary}>
            {t("organizer.playersCount", {
              players: match.players,
              capacity: match.capacity,
            })}
          </AppText>
        </AppRow>

        <AppText variant="body-sm" color={colors.text.secondary}>
          {t(
            match.players >= match.capacity
              ? "organizer.full"
              : "organizer.registrations",
          )}
        </AppText>
      </AppRow>

      {canManage && (
        <Button
          fullWidth
          onPress={() => onManage(match.id)}
          icon={
            <Ionicons
              name="clipboard-outline"
              size={18}
              color={colors.text.inverse}
            />
          }
        >
          {t("organizer.manageMatch")}
        </Button>
      )}
    </Card>
  );
}
