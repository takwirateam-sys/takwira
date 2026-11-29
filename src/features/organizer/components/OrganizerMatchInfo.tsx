import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppText, Card } from "@/components/ui";
import type { OrganizerMatchDetails } from "@/features/organizer/types/organizer-match-details.types";
import { colors } from "@/theme";

interface Props {
  match: OrganizerMatchDetails;
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-background-accent">
        <Ionicons name={icon} size={19} color={colors.primary.DEFAULT} />
      </View>

      <View className="flex-1 gap-1">
        <AppText variant="body-sm" color={colors.text.secondary}>
          {label}
        </AppText>
        <AppText variant="label-md" color={colors.text.primary}>
          {value}
        </AppText>
      </View>
    </View>
  );
}

export default function OrganizerMatchInfo({ match }: Props) {
  const { t } = useTranslation();

  return (
    <Card padding="md" className="gap-4">
      <AppText variant="headline-sm" color={colors.text.primary}>
        {match.title}
      </AppText>

      <InfoRow
        icon="calendar-outline"
        label={t("organizer.details.date")}
        value={match.dateLabel}
      />

      <InfoRow
        icon="time-outline"
        label={t("organizer.details.time")}
        value={`${match.startTime} - ${match.endTime}`}
      />

      <InfoRow
        icon="location-outline"
        label={t("organizer.details.location")}
        value={[match.venue, match.pitch, match.city]
          .filter(Boolean)
          .join(" · ")}
      />

      {match.address ? (
        <InfoRow
          icon="navigate-outline"
          label={t("organizer.details.address")}
          value={match.address}
        />
      ) : null}

      <View className="h-px bg-border" />

      <View className="flex-row gap-3">
        <View className="flex-1 gap-1 rounded-xl bg-background-accent p-3">
          <AppText variant="body-sm" color={colors.text.secondary}>
            {t("organizer.details.format")}
          </AppText>
          <AppText variant="headline-sm" color={colors.text.primary}>
            {match.format}
          </AppText>
        </View>

        <View className="flex-1 gap-1 rounded-xl bg-background-accent p-3">
          <AppText variant="body-sm" color={colors.text.secondary}>
            {t("organizer.details.players")}
          </AppText>
          <AppText variant="headline-sm" color={colors.primary.DEFAULT}>
            {t("organizer.details.playersCount", {
              current: match.players.length,
              capacity: match.capacity,
            })}
          </AppText>
        </View>
      </View>
    </Card>
  );
}
