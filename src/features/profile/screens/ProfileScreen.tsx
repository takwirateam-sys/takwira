import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Image, Pressable, View } from "react-native";

import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { AppScreen, AppText, Card } from "@/components/ui";
import { mockPlayerProfile } from "@/features/profile/data/mockPlayerProfile";
import { colors } from "@/theme";

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const [photoUri, setPhotoUri] = useState<string | null>(
    mockPlayerProfile.photoUri,
  );

  const isArabic = i18n.resolvedLanguage?.startsWith("ar");

  const choosePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        t("profile.photoPermissionTitle"),
        t("profile.photoPermissionMessage"),
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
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
          onPress: () => router.replace("/"),
        },
      ],
    );
  };

  const settings = [
    {
      icon: "person-outline" as const,
      label: t("profile.editProfile"),
      onPress: () =>
        router.push({
          pathname: "/create-profile",
          params: { mode: "edit", photoUri: photoUri ?? "" },
        }),
    },
  ];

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
            <Pressable onPress={choosePhoto} className="relative">
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  className="h-20 w-20 rounded-full"
                />
              ) : (
                <View className="h-20 w-20 items-center justify-center rounded-full bg-primary">
                  <AppText variant="headline-lg" color={colors.text.inverse}>
                    {mockPlayerProfile.fullName.charAt(0).toUpperCase()}
                  </AppText>
                </View>
              )}

              <View className="absolute bottom-0 right-0 h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-secondary">
                <Ionicons name="camera" size={14} color={colors.text.inverse} />
              </View>
            </Pressable>

            <View className="flex-1 gap-1">
              <AppText variant="headline-sm">
                {mockPlayerProfile.fullName}
              </AppText>
              <AppText variant="body-sm" color={colors.text.secondary}>
                +216 XX XXX XXX
              </AppText>
              <Pressable onPress={choosePhoto}>
                <AppText variant="label-md" color={colors.secondary.DEFAULT}>
                  {t("profile.changePhoto")}
                </AppText>
              </Pressable>
            </View>
          </View>
        </Card>

        {/* Statistics */}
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
              12
            </AppText>
            <AppText variant="body-sm" color={colors.text.secondary}>
              {t("profile.matchesPlayed")}
            </AppText>
          </Card>

          <Card variant="elevated" padding="md" className="flex-1 gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-background">
              <Ionicons
                name="shield-outline"
                size={23}
                color={colors.secondary.DEFAULT}
              />
            </View>
            <AppText variant="headline-sm" color={colors.primary.DEFAULT}>
              {t(`profile.positions.${mockPlayerProfile.position}`)}
            </AppText>
            <AppText variant="body-sm" color={colors.text.secondary}>
              {t("profile.preferredPosition")}
            </AppText>
          </Card>
        </View>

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
