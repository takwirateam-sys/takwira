import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Image, Pressable, View } from "react-native";

import AppText from "@/components/ui/AppText";
import { colors } from "@/theme";

interface ProfilePhotoPickerProps {
  value?: string | null;
  onChange: (uri: string | null) => void;
  isEditing?: boolean;
}

export default function ProfilePhotoPicker({
  value,
  onChange,
  isEditing = false,
}: ProfilePhotoPickerProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    try {
      setLoading(true);

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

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
        onChange(result.assets[0].uri);
      }
    } catch {
      Alert.alert(t("profile.photoErrorTitle"), t("profile.photoErrorMessage"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="items-center gap-3">
      <Pressable
        onPress={pickImage}
        disabled={loading}
        accessibilityRole="button"
        accessibilityLabel={t(
          isEditing ? "profile.changePhoto" : "profile.addPhoto",
        )}
        className="h-[116px] w-[116px] items-center justify-center rounded-full border-2 border-dashed"
        style={{
          backgroundColor: colors.background.surface,
          borderColor: colors.secondary.DEFAULT,
          opacity: loading ? 0.6 : 1,
        }}
      >
        {value ? (
          <Image
            source={{ uri: value }}
            className="h-full w-full rounded-full"
            resizeMode="cover"
          />
        ) : (
          <View className="items-center gap-2">
            <Ionicons
              name="camera-outline"
              size={28}
              color={colors.secondary.DEFAULT}
            />
            <AppText variant="label-sm" color={colors.text.secondary}>
              {t("profile.addPhoto")}
            </AppText>
          </View>
        )}

        {value && (
          <View className="absolute bottom-0 right-0 h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-secondary">
            <Ionicons name="camera" size={16} color={colors.text.inverse} />
          </View>
        )}
      </Pressable>

      <AppText variant="body-sm" color={colors.text.secondary}>
        {t(isEditing ? "profile.editPhotoHint" : "profile.photoHint")}
      </AppText>
    </View>
  );
}
