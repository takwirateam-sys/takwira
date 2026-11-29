import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Pressable,
    RefreshControl,
    View,
} from "react-native";

import { AppScreen, AppText, Button } from "@/components/ui";
import OrganizerMatchHeader from "@/features/organizer/components/OrganizerMatchHeader";
import OrganizerMatchInfo from "@/features/organizer/components/OrganizerMatchInfo";
import OrganizerMatchPlayers from "@/features/organizer/components/OrganizerMatchPlayers";
import { useOrganizerMatchDetails } from "@/features/organizer/hooks/useOrganizerMatchDetails";
import { useAuth } from "@/providers/AuthProvider";
import { colors, spacing } from "@/theme";

export default function OrganizerMatchScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const matchQuery = useOrganizerMatchDetails(
    typeof id === "string" ? id : undefined,
    user?.id,
  );

  const handleRefresh = async () => {
    await matchQuery.refetch();
  };

  return (
    <AppScreen
      scrollable
      edges={[]}
      backgroundColor={colors.background.DEFAULT}
      header={<OrganizerMatchHeader onBack={() => router.back()} />}
      headerBackgroundColor={colors.background.surface}
      headerContainerStyle={{
        paddingHorizontal: 2 * spacing.s10,
        paddingVertical: 2 * spacing.s8,
      }}
      refreshControl={
        <RefreshControl
          refreshing={matchQuery.isRefetching}
          onRefresh={handleRefresh}
        />
      }
    >
      <View className="flex-1 gap-5 px-5 pb-8 pt-4">
        {matchQuery.isLoading ? (
          <View className="items-center py-16">
            <ActivityIndicator color={colors.primary.DEFAULT} />
            <AppText color={colors.text.secondary}>
              {t("organizer.details.loading")}
            </AppText>
          </View>
        ) : matchQuery.isError ? (
          <View className="items-center gap-3 py-10">
            <AppText color={colors.text.secondary}>
              {t("organizer.details.loadError")}
            </AppText>

            <Pressable onPress={() => void matchQuery.refetch()}>
              <AppText variant="label-md" color={colors.primary.DEFAULT}>
                {t("common.actions.retry")}
              </AppText>
            </Pressable>
          </View>
        ) : !matchQuery.data ? (
          <View className="items-center py-10">
            <AppText color={colors.text.secondary}>
              {t("organizer.details.notFound")}
            </AppText>
          </View>
        ) : (
          <>
            <Button
              fullWidth
              onPress={() =>
                router.push({
                  pathname: "/(organizer)/matches/[id]/scanner",
                  params: { id },
                })
              }
            >
              {t("organizer.scanner.open")}
            </Button>
            <OrganizerMatchInfo match={matchQuery.data} />
            <OrganizerMatchPlayers players={matchQuery.data.players} />
          </>
        )}
      </View>
    </AppScreen>
  );
}
