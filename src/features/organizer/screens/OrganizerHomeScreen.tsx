import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RefreshControl, View } from "react-native";

import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { AppRow, AppScreen, AppText, Button } from "@/components/ui";
import OrganizerMatchCard from "@/features/organizer/components/OrganizerMatchCard";
import { useAssignedMatches } from "@/features/organizer/hooks/useAssignedMatches";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useAuth } from "@/providers/AuthProvider";
import { colors } from "@/theme";

export default function OrganizerHomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile(user?.id);
  const {
    data: matches = [],
    isLoading,
    isError,
    refetch,
  } = useAssignedMatches(user?.id);

  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }

  return (
    <AppScreen
      edges={[]}
      scrollable
      headerBackgroundColor={colors.background.surface}
      header={
        <View className="px-5 pb-5 pt-5">
          <AppRow justify="space-between" align="center">
            <View className="gap-1">
              <AppText variant="headline-md" color={colors.primary.DEFAULT}>
                TAKWIRA
              </AppText>
              <AppText variant="label-sm" color={colors.text.secondary}>
                {t("organizer.supervisor")}
              </AppText>
            </View>

            <View className="flex-row items-center gap-2">
              <View className="h-10 w-10 items-center justify-center rounded-full bg-background-surface">
                <Ionicons
                  name="person-outline"
                  size={21}
                  color={colors.primary.DEFAULT}
                />
              </View>
              <View>
                <AppText variant="label-md" color={colors.text.primary}>
                  {profile?.full_name?.split(" ")[0] ??
                    t("organizer.organizer")}
                </AppText>
                <AppText variant="body-sm" color={colors.text.secondary}>
                  {t("organizer.manager")}
                </AppText>
              </View>
            </View>
          </AppRow>
          <LanguageSwitcher className="pt-4" />
        </View>
      }
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <View className="gap-6 px-5 pb-10 pt-5">
        <View className="gap-2">
          <AppText variant="headline-lg" color={colors.text.primary}>
            {t("organizer.assignedMatches")}
          </AppText>
          <AppText variant="body-md" color={colors.text.secondary}>
            {t("organizer.assignedMatchesDescription")}
          </AppText>
        </View>

        <AppRow justify="space-between" align="center">
          <AppText variant="headline-sm" color={colors.primary.DEFAULT}>
            {t("organizer.upcomingMatches")}
          </AppText>
          <AppText variant="label-sm" color={colors.text.secondary}>
            {t("organizer.matchesCount", { count: matches.length })}
          </AppText>
        </AppRow>

        {isLoading ? (
          <AppText color={colors.text.secondary}>
            {t("organizer.loadingMatches")}
          </AppText>
        ) : isError ? (
          <View className="gap-3 rounded-2xl bg-background-surface p-5">
            <AppText color={colors.text.primary}>
              {t("organizer.loadError")}
            </AppText>
            <Button onPress={() => void refetch()} variant="outlined">
              {t("common.actions.retry")}
            </Button>
          </View>
        ) : matches.length === 0 ? (
          <View className="items-center gap-3 rounded-2xl bg-background-surface px-5 py-10">
            <Ionicons
              name="calendar-outline"
              size={38}
              color={colors.text.secondary}
            />
            <AppText variant="label-lg" color={colors.text.primary}>
              {t("organizer.noMatches")}
            </AppText>
            <AppText
              variant="body-sm"
              color={colors.text.secondary}
              align="center"
            >
              {t("organizer.noMatchesDescription")}
            </AppText>
          </View>
        ) : (
          <View className="gap-4">
            {matches.map((match) => (
              <OrganizerMatchCard
                key={match.id}
                match={match}
                onManage={(matchId) =>
                  router.push({
                    pathname: "/(organizer)/matches/[id]",
                    params: { id: matchId },
                  })
                }
              />
            ))}
          </View>
        )}

        <Button variant="outlined" fullWidth onPress={() => void signOut()}>
          {t("profile.logout")}
        </Button>
      </View>
    </AppScreen>
  );
}
