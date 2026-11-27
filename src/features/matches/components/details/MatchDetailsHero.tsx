import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Image, Linking, Pressable, View } from "react-native";

import { AppText, Card } from "@/components/ui";
import MatchDetailsInfo from "@/features/matches/components/details/MatchDetailsInfo";
import type { MatchDetails } from "@/features/matches/types/match-details.types";
import { colors } from "@/theme";

interface MatchDetailsHeroProps {
  match: MatchDetails;
}

export default function MatchDetailsHero({ match }: MatchDetailsHeroProps) {
  const { t } = useTranslation();

  const openMap = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      match.address,
    )}`;

    Linking.openURL(url);
  };

  return (
    <View className="gap-4">
      <Card padding="md" className="gap-3">
        <AppText variant="headline-lg" color={colors.text.primary}>
          {match.title}
        </AppText>

        <Image
          source={require("../../../../../assets/images/terrain-placeholder.jpg")}
          resizeMode="cover"
          className="h-52 w-full rounded-2xl"
        />

        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-1 flex-row items-center gap-2">
            <Ionicons
              name="location-outline"
              size={19}
              color={colors.secondary.DEFAULT}
            />

            <AppText variant="body-md" color={colors.text.secondary}>
              {match.address}
            </AppText>
          </View>

          <Pressable
            onPress={openMap}
            className="flex-row items-center gap-1"
            accessibilityRole="link"
          >
            <AppText variant="label-lg" color={colors.secondary.DEFAULT}>
              {t("matches.details.viewMap")}
            </AppText>

            <Ionicons
              name="arrow-forward"
              size={16}
              color={colors.secondary.DEFAULT}
            />
          </Pressable>
        </View>
      </Card>

      <MatchDetailsInfo match={match} />
    </View>
  );
}
