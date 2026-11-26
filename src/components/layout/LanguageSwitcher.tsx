import { AppRow, AppText } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const currentLanguage = i18n.resolvedLanguage || i18n.language;
  const isFrench = currentLanguage === "fr";

  return (
    <AppRow justify="flex-end" gap={8} className="bg-background px-5 py-2">
      <Pressable
        onPress={() => i18n.changeLanguage("fr")}
        accessibilityRole="button"
        accessibilityState={{ selected: isFrench }}
        className={`rounded-full border px-4 py-2 ${
          isFrench ? "border-primary bg-primary" : "border-border bg-white"
        }`}
      >
        <AppText variant="label-md" color={isFrench ? "#FFFFFF" : "#17221E"}>
          🇫🇷 FR
        </AppText>
      </Pressable>

      <Pressable
        onPress={() => i18n.changeLanguage("ar-TN")}
        accessibilityRole="button"
        accessibilityState={{ selected: !isFrench }}
        className={`rounded-full border px-4 py-2 ${
          !isFrench ? "border-primary bg-primary" : "border-border bg-white"
        }`}
      >
        <AppText variant="label-md" color={!isFrench ? "#FFFFFF" : "#17221E"}>
          🇹🇳 تونسي
        </AppText>
      </Pressable>
    </AppRow>
  );
}
