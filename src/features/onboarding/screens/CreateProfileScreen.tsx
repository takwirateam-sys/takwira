import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppScreen, AppText, Button, Input } from "@/components/ui";
import AuthStepHeader from "@/features/onboarding/components/AuthStepHeader";
import PositionSelector from "@/features/onboarding/components/PositionSelector";
import ProfilePhotoPicker from "@/features/onboarding/components/ProfilePhotoPicker";
import SkillLevelSelector from "@/features/onboarding/components/SkillLevelSelector";

import type {
  PlayerPosition,
  PlayerSkillLevel,
} from "@/features/profile/player-profile.types";

import { useSaveProfile } from "@/features/profile/hooks/useSaveProfile";
import {
  getAvatarUrl,
  getMyProfile,
} from "@/features/profile/services/profileService";
import { supabase } from "@/libs/supabase";
import { colors } from "@/theme";

export default function CreateProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const isEditing = mode === "edit";

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState<PlayerPosition | null>(null);
  const [skillLevel, setSkillLevel] = useState<PlayerSkillLevel | null>(null);
  const saveProfileMutation = useSaveProfile();
  const [errors, setErrors] = useState({
    fullName: "",
    position: "",
    skillLevel: "",
  });

  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(isEditing);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!isEditing) return;

    let mounted = true;

    async function loadProfile() {
      try {
        const { data, error } = await supabase.auth.getUser();

        if (error) throw error;
        if (!data.user) throw new Error("User not authenticated");

        const profile = await getMyProfile(data.user.id);

        if (!profile) {
          throw new Error("Profile not found");
        }

        if (!mounted) return;

        setFullName(profile.full_name);
        setPosition(profile.position);
        setSkillLevel(profile.skill_level);
        setPhotoUri(getAvatarUrl(profile.avatar_path));
      } catch (error) {
        console.error("Profile loading error:", error);
        if (mounted) {
          setSubmitError(t("profile.loadError"));
        }
      } finally {
        if (mounted) setLoadingProfile(false);
      }
    }

    void loadProfile();

    return () => {
      mounted = false;
    };
  }, [isEditing, t]);

  const nameParts = fullName.trim().split(/\s+/).filter(Boolean);

  const isFormValid =
    nameParts.length >= 2 && position !== null && skillLevel !== null;

  async function handleSaveProfile() {
    const name = fullName.trim();
    const parts = name.split(/\s+/).filter(Boolean);

    const nextErrors = {
      fullName: parts.length < 2 ? t("profile.fullNameRequired") : "",
      position: position ? "" : t("profile.positionRequired"),
      skillLevel: skillLevel ? "" : t("profile.skillLevelRequired"),
    };

    setErrors(nextErrors);
    setSubmitError("");

    if (Object.values(nextErrors).some(Boolean) || loading) {
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.getUser();

      if (error) throw error;
      if (!data.user) throw new Error("User not authenticated");

      await saveProfileMutation.mutateAsync({
        userId: data.user.id,
        fullName: name,
        position: position!,
        skillLevel: skillLevel!,
        photoUri,
      });

      if (isEditing) {
        router.back();
      } else {
        router.replace("/(tabs)/home");
      }
    } catch (error) {
      console.error("Profile save error:", error);
      setSubmitError(t("profile.saveError"));
    } finally {
      setLoading(false);
    }
  }

  if (loadingProfile) {
    return (
      <AppScreen backgroundColor={colors.background.DEFAULT} edges={["bottom"]}>
        <View className="flex-1 items-center justify-center">
          <AppText color={colors.text.secondary}>
            {t("profile.loading")}
          </AppText>
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen
      backgroundColor={colors.background.DEFAULT}
      edges={["bottom"]}
      scrollable
    >
      <View className="flex-1 px-5 pt-1 pb-8">
        <AuthStepHeader step={3} hideProgress={isEditing} />

        <View className="mt-6 gap-2">
          <AppText variant="headline-lg">
            {t(
              isEditing
                ? "profile.editProfileTitle"
                : "auth.createProfileTitle",
            )}
          </AppText>

          <AppText variant="body-md" color={colors.text.secondary}>
            {t(
              isEditing
                ? "profile.editProfileDescription"
                : "auth.createProfileDescription",
            )}
          </AppText>
        </View>

        <View className="mt-8">
          <ProfilePhotoPicker
            value={photoUri}
            onChange={setPhotoUri}
            isEditing={isEditing}
          />
        </View>

        <View className="mt-8 gap-2">
          <AppText variant="label-lg">{t("profile.fullName")}</AppText>

          <Input
            value={fullName}
            onChangeText={(value) => {
              setFullName(value);
              setErrors((previous) => ({
                ...previous,
                fullName: "",
              }));
            }}
            placeholder={t("profile.fullNamePlaceholder")}
            autoCapitalize="words"
            returnKeyType="done"
            editable={!loading}
            style={{
              fontSize: 14,
              lineHeight: 20,
            }}
            leftElement={
              <Ionicons
                name="person-outline"
                size={19}
                color={colors.text.secondary}
              />
            }
            error={errors.fullName}
          />
        </View>

        <View className="mt-8">
          <PositionSelector
            value={position}
            onChange={(value) => {
              setPosition(value);
              setErrors((previous) => ({
                ...previous,
                position: "",
              }));
            }}
          />

          {errors.position ? (
            <AppText variant="body-sm" color={colors.status.error}>
              {errors.position}
            </AppText>
          ) : null}
        </View>

        <View className="mt-6">
          <SkillLevelSelector
            value={skillLevel}
            onChange={(value) => {
              setSkillLevel(value);
              setErrors((previous) => ({
                ...previous,
                skillLevel: "",
              }));
            }}
          />

          {errors.skillLevel ? (
            <AppText variant="body-sm" color={colors.status.error}>
              {errors.skillLevel}
            </AppText>
          ) : null}
        </View>

        {submitError ? (
          <View className="mt-4">
            <AppText variant="body-sm" color={colors.status.error}>
              {submitError}
            </AppText>
          </View>
        ) : null}

        <View className="mt-8">
          <Button
            fullWidth
            loading={loading}
            disabled={!isFormValid || loading}
            onPress={handleSaveProfile}
          >
            {t(isEditing ? "profile.saveProfile" : "profile.createProfile")}
          </Button>
        </View>
      </View>
    </AppScreen>
  );
}
