import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Alert, Image, Linking, Pressable, Switch, View } from "react-native";

import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { AppScreen, AppText, Button, Card } from "@/components/ui";
import { usePlayedMatchesCount } from "@/features/profile/hooks/usePlayedMatchesCount";
import { usePushNotificationPreference } from "@/features/notifications/hooks/usePushNotificationPreference";
import { registerForPushNotificationsAsync } from "@/features/notifications/services/push-notifications.service";
import { usePlayerReliability } from "@/features/profile/hooks/usePlayerReliability";
import PlayerReliabilityCard from "@/features/profile/components/PlayerReliabilityCard";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { getAvatarUrl } from "@/features/profile/services/profileService";
import { useAuth } from "@/providers/AuthProvider";
import { colors } from "@/theme";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { t, i18n } = useTranslation();

  const { data: profile, isLoading, isError, refetch } = useProfile(user?.id);
  const {
    enabled: pushEnabled,
    isLoading: isPushPreferenceLoading,
    isError: isPushPreferenceError,
    isPending: isPushPreferenceSaving,
    setEnabled: savePushPreference,
  } = usePushNotificationPreference(user?.id);

  const handlePushPreferenceChange = async (enabled: boolean) => {
    try {
      if (enabled) {
        const token = await registerForPushNotificationsAsync();
        if (!token) {
          Alert.alert(
            t("profile.pushPermissionTitle"),
            t("profile.pushPermissionMessage"),
            [
              { text: t("profile.cancel"), style: "cancel" },
              {
                text: t("profile.openSettings"),
                onPress: () => void Linking.openSettings(),
              },
            ],
          );
          return;
        }
      }

      // Keep device tokens registered when disabled; the server preference
      // prevents both newly queued and not-yet-sent push messages.
      await savePushPreference(enabled);
    } catch (error) {
      Alert.alert(
        t("profile.pushPreferenceErrorTitle"),
        error instanceof Error ? error.message : t("profile.pushPreferenceError"),
      );
    }
  };

  const { data: playedMatchesCount = 0, isLoading: isPlayedMatchesLoading } =
    usePlayedMatchesCount(user?.id);
  const {
    data: reliability,
    isLoading: isReliabilityLoading,
    isError: isReliabilityError,
  } = usePlayerReliability(user?.id);

  const isArabic = i18n.resolvedLanguage?.startsWith("ar");

  const photoUri = useMemo(
    () => getAvatarUrl(profile?.avatar_path ?? null),
    [profile],
  );

  const openEditProfile = () => {
    router.push({
      pathname: "/create-profile",
      params: { mode: "edit" },
    });
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const confirmLogout = () => {
    Alert.alert(
      t("profile.logoutConfirmTitle"),
      t("profile.logoutConfirmMessage"),
      [
        {
          text: t("profile.cancel"),
          style: "cancel",
        },
        {
          text: t("profile.logout"),
          style: "destructive",
          onPress: handleSignOut,
        },
      ],
    );
  };

  const settings = [
    {
      icon: "person-outline" as const,
      label: t("profile.editProfile"),
      onPress: openEditProfile,
    },
  ];

  if (isLoading) {
    return (
      <AppScreen edges={[]}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary.DEFAULT} />
        </View>
      </AppScreen>
    );
  }

  if (isError) {
    return (
      <AppScreen edges={[]}>
        <View className="flex-1 items-center justify-center gap-4 px-5">
          <AppText>{t("common.errors.generic")}</AppText>
          <Button onPress={() => void refetch()}>
            {t("common.actions.retry")}
          </Button>
        </View>
      </AppScreen>
    );
  }

  const fullName = profile?.full_name ?? "";
  const firstLetter = fullName.trim().charAt(0).toUpperCase();

  return (
    <AppScreen
      scrollable
      edges={[]}
      headerBackgroundColor={colors.background.surface}
      header={
        <View className="px-5 py-4">
          <AppText variant="headline-lg">{t("profile.screenTitle")}</AppText>
        </View>
      }
    >
      <View className="gap-6 px-5 pt-4">
        {/* User card */}
        <Card variant="elevated" padding="lg" className="gap-4">
          <View
            className={`items-center gap-4 ${
              isArabic ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <Pressable onPress={openEditProfile} className="relative">
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  className="h-20 w-20 rounded-full"
                />
              ) : (
                <View className="h-20 w-20 items-center justify-center rounded-full bg-primary">
                  <AppText variant="headline-lg" color={colors.text.inverse}>
                    {firstLetter || "?"}
                  </AppText>
                </View>
              )}

              <View className="absolute bottom-0 right-0 h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-secondary">
                <Ionicons name="camera" size={14} color={colors.text.inverse} />
              </View>
            </Pressable>

            <View className="flex-1 gap-1">
              <AppText variant="headline-sm">{fullName || "—"}</AppText>

              <AppText variant="body-sm" color={colors.text.secondary}>
                {user?.phone ?? "—"}
              </AppText>

              <Pressable onPress={openEditProfile}>
                <AppText variant="label-md" color={colors.secondary.DEFAULT}>
                  {t("profile.changePhoto")}
                </AppText>
              </Pressable>
            </View>
          </View>
        </Card>

        {/* Statistics */}
        <View className="gap-3">
          <View className="flex-row gap-3">
            <Card variant="elevated" padding="md" className="flex-1 gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-background">
                <Ionicons
                  name="football-outline"
                  size={23}
                  color={colors.secondary.DEFAULT}
                />
              </View>

              <AppText variant="headline-lg" color={colors.primary.DEFAULT}>
                {isPlayedMatchesLoading ? "..." : playedMatchesCount}
              </AppText>

              <AppText variant="body-sm" color={colors.text.secondary}>
                {t("profile.matchesPlayed")}
              </AppText>
            </Card>

            <Card variant="elevated" padding="md" className="flex-1 gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-background">
                <Ionicons
                  name="football"
                  size={23}
                  color={colors.secondary.DEFAULT}
                />
              </View>

              <AppText variant="headline-lg" color={colors.primary.DEFAULT}>
                {profile?.total_goals ?? 0}
              </AppText>

              <AppText variant="body-sm" color={colors.text.secondary}>
                {t("profile.goalsScored")}
              </AppText>
            </Card>
          </View>

          <Card variant="elevated" padding="md" className="flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-background">
              <Ionicons
                name="shield-outline"
                size={23}
                color={colors.secondary.DEFAULT}
              />
            </View>
            <View className="flex-1 gap-1">
              <AppText variant="label-lg" color={colors.primary.DEFAULT}>
                {profile?.position
                  ? t(`profile.positions.${profile.position}`)
                  : "—"}
              </AppText>
              <AppText variant="body-sm" color={colors.text.secondary}>
                {t("profile.preferredPosition")}
              </AppText>
            </View>
          </Card>
        </View>


        <PlayerReliabilityCard reliability={reliability} isLoading={isReliabilityLoading} isError={isReliabilityError} />

        {/* Account settings */}
        <View className="gap-3">
          <AppText variant="headline-sm">
            {t("profile.accountSettings")}
          </AppText>

          <Card variant="elevated" padding="md" className="gap-1">
            {settings.map((item, index) => (
              <View key={item.label}>
                <Pressable
                  onPress={item.onPress}
                  className={`min-h-14 items-center justify-between ${
                    isArabic ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <View
                    className={`flex-1 items-center gap-3 ${
                      isArabic ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <Ionicons
                      name={item.icon}
                      size={21}
                      color={colors.text.secondary}
                    />
                    <AppText variant="label-lg">{item.label}</AppText>
                  </View>

                  <Ionicons
                    name={isArabic ? "chevron-back" : "chevron-forward"}
                    size={18}
                    color={colors.text.secondary}
                  />
                </Pressable>

                {index !== settings.length - 1 && (
                  <View className="h-px bg-border" />
                )}
              </View>
            ))}

            <View className="h-px bg-border" />

            {/* Language */}
            <View
              className={`min-h-16 items-center gap-2 ${
                isArabic ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <View
                className={`flex-1 items-center gap-3 ${
                  isArabic ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <Ionicons
                  name="language-outline"
                  size={21}
                  color={colors.text.secondary}
                />
                <AppText variant="label-lg">{t("profile.language")}</AppText>
              </View>

              <LanguageSwitcher className="flex-row gap-2" />
            </View>

            <View className="h-px bg-border" />

            {/* Push notifications */}
            <View
              className={`min-h-16 items-center gap-3 ${isArabic ? "flex-row-reverse" : "flex-row"}`}
            >
              <View className={`flex-1 gap-1 ${isArabic ? "items-end" : "items-start"}`}>
                <View className={`items-center gap-2 ${isArabic ? "flex-row-reverse" : "flex-row"}`}>
                  <Ionicons
                    name="notifications-outline"
                    size={21}
                    color={colors.text.secondary}
                  />
                  <AppText variant="label-lg">{t("profile.pushNotifications")}</AppText>
                </View>
                <AppText variant="body-sm" color={colors.text.secondary}>
                  {t("profile.pushNotificationsDescription")}
                </AppText>
              </View>
              <Switch
                value={pushEnabled ?? true}
                onValueChange={(value) => void handlePushPreferenceChange(value)}
                disabled={!user?.id || isPushPreferenceLoading || isPushPreferenceSaving || isPushPreferenceError}
                trackColor={{ false: colors.border, true: colors.background.accent }}
                thumbColor={pushEnabled ? colors.primary.dark : colors.background.surface}
                accessibilityRole="switch"
                accessibilityLabel={t("profile.pushNotifications")}
              />
            </View>
          </Card>
        </View>

        {/* Logout */}
        <Pressable
          onPress={confirmLogout}
          className={`min-h-14 items-center justify-center gap-3 rounded-2xl border border-status-error bg-background-surface px-4 ${
            isArabic ? "flex-row-reverse" : "flex-row"
          }`}
        >
          <Ionicons
            name="log-out-outline"
            size={21}
            color={colors.status.error}
          />
          <AppText variant="label-lg" color={colors.status.error}>
            {t("profile.logout")}
          </AppText>
        </Pressable>
      </View>
    </AppScreen>
  );
}
