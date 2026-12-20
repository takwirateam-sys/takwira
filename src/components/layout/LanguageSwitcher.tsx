import { AppRow, AppText } from "@/components/ui";
import { spacing } from "@/theme";
import { useTranslation } from "react-i18next";
import { supabase } from "@/libs/supabase";
import { Pressable } from "react-native";

interface LanguageSwitcherProps {
  className?: string;
}

export default function LanguageSwitcher({
  className = "bg-background px-5 py-2",
}: LanguageSwitcherProps) {
  const { i18n } = useTranslation();

  const currentLanguage = i18n.resolvedLanguage || i18n.language;
  const isFrench = currentLanguage === "fr";

  const changeLanguage = async (language: "fr" | "ar-TN") => {
    await i18n.changeLanguage(language);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase
      .from("profiles")
      .update({ preferred_language: language })
      .eq("id", user.id);
    if (error) console.warn("Impossible de synchroniser la langue du profil:", error.message);
  };

  return (
    <AppRow
      justify="flex-end"
      gap={spacing.s7}
      className={className}
    >
      <Pressable
        onPress={() => void changeLanguage("fr")}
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
        onPress={() => void changeLanguage("ar-TN")}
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
