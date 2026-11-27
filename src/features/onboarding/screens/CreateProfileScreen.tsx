import { AppScreen, AppText, Button, Input } from "@/components/ui";
import AuthStepHeader from "@/features/onboarding/components/AuthStepHeader";
import PositionSelector from "@/features/onboarding/components/PositionSelector";
import ProfilePhotoPicker from "@/features/onboarding/components/ProfilePhotoPicker";
import SkillLevelSelector from "@/features/onboarding/components/SkillLevelSelector";
import { colors } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

type Position = "goalkeeper" | "defender" | "midfielder" | "attacker";

type SkillLevel = "beginner" | "intermediate" | "advanced" | "competitive";

export default function CreateProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState<Position | null>(null);
  const [skillLevel, setSkillLevel] = useState<SkillLevel | null>(null);

  const [errors, setErrors] = useState({
    fullName: "",
    position: "",
    skillLevel: "",
  });

  const [loading, setLoading] = useState(false);

  const nameParts = fullName.trim().split(/\s+/).filter(Boolean);

  const isFormValid =
    nameParts.length >= 2 && position !== null && skillLevel !== null;

  function handleCreateProfile() {
    const name = fullName.trim();
    const parts = name.split(/\s+/).filter(Boolean);

    const nextErrors = {
      fullName: parts.length < 2 ? t("profile.fullNameRequired") : "",
      position: position ? "" : t("profile.positionRequired"),
      skillLevel: skillLevel ? "" : t("profile.skillLevelRequired"),
    };

    setErrors(nextErrors);

    const hasErrors = Object.values(nextErrors).some(Boolean);

    if (hasErrors || loading) return;

    // Temporaire : sera remplacé par l'appel à l'API NestJS.
    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      console.log("Profile ready:", {
        fullName: name,
        photoUri,
        position,
        skillLevel,
      });

      router.push("/(tabs)/home");
    }, 500);
  }

  return (
    <AppScreen
      backgroundColor={colors.background.DEFAULT}
      edges={["bottom"]}
      scrollable
    >
      <View className="flex-1 px-5 pt-1 pb-8">
        <AuthStepHeader step={3} />

        <View className="mt-6 gap-2">
          <AppText variant="headline-lg">
            {t("auth.createProfileTitle")}
          </AppText>

          <AppText variant="body-md" color={colors.text.secondary}>
            {t("auth.createProfileDescription")}
          </AppText>
        </View>

        <View className="mt-8">
          <ProfilePhotoPicker value={photoUri} onChange={setPhotoUri} />
        </View>

        <View className="mt-8 gap-2">
          <AppText variant="label-lg">{t("profile.fullName")}</AppText>

          <Input
            value={fullName}
            onChangeText={(value) => {
              setFullName(value);

              if (errors.fullName) {
                setErrors((previous) => ({
                  ...previous,
                  fullName: "",
                }));
              }
            }}
            placeholder={t("profile.fullNamePlaceholder")}
            autoCapitalize="words"
            returnKeyType="done"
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

        <View className="mt-8">
          <Button
            fullWidth
            loading={loading}
            disabled={!isFormValid || loading}
            onPress={handleCreateProfile}
          >
            {t("profile.createProfile")}
          </Button>
        </View>
      </View>
    </AppScreen>
  );
}
