import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, View } from "react-native";

import { AppScreen, AppText } from "@/components/ui";
import OrganizerMatchHeader from "@/features/organizer/components/OrganizerMatchHeader";
import OrganizerMatchLive from "@/features/organizer/components/OrganizerMatchLive";
import { useOrganizerMatchDetails } from "@/features/organizer/hooks/useOrganizerMatchDetails";
import { useOrganizerMatchLive } from "@/features/organizer/hooks/useOrganizerMatchLive";
import { useAuth } from "@/providers/AuthProvider";
import { colors, spacing } from "@/theme";

export default function OrganizerMatchLiveScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const matchId = typeof id === "string" ? id : "";

  const matchQuery = useOrganizerMatchDetails(matchId, user?.id);

  const live = useOrganizerMatchLive(matchId, user?.id ?? "");
  const isBusy =
    live.start.isPending ||
    live.addGoal.isPending ||
    live.deleteGoal.isPending ||
    live.finish.isPending ||
    live.pause.isPending ||
    live.resume.isPending;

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
    >
      <View className="flex-1 gap-5 px-5 pb-8 pt-4">
        {matchQuery.isLoading ? (
          <View className="items-center py-16">
            <ActivityIndicator color={colors.primary.DEFAULT} />
            <AppText color={colors.text.secondary}>
              {t("organizer.details.loading")}
            </AppText>
          </View>
        ) : matchQuery.isError || !matchQuery.data ? (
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
        ) : (
          <OrganizerMatchLive
            match={matchQuery.data}
            isBusy={isBusy}
            onAddGoal={(params) => live.addGoal.mutateAsync(params)}
            onDeleteGoal={(goalId) => live.deleteGoal.mutateAsync(goalId)}
            onFinish={() => live.finish.mutateAsync()}
            onPause={() => live.pause.mutateAsync()}
            onResume={() => live.resume.mutateAsync()}
          />
        )}
      </View>
    </AppScreen>
  );
}
