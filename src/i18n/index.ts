import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import arTN from "./locales/ar-tn";
import fr from "./locales/fr";

const LANGUAGE_STORAGE_KEY = "@takwira/language";

const deviceLanguage = getLocales()[0]?.languageCode;
const defaultLanguage = deviceLanguage === "ar" ? "ar-TN" : "fr";

const resources = {
  fr: { translation: fr },
  "ar-TN": { translation: arTN },
};

export const i18nReady = (async () => {
  let initialLanguage = defaultLanguage;

  try {
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);

    if (savedLanguage === "fr" || savedLanguage === "ar-TN") {
      initialLanguage = savedLanguage;
    }
  } catch (error) {
    console.warn("Impossible de récupérer la langue sauvegardée:", error);
  }

  await i18n.use(initReactI18next).init({
    resources,
    lng: initialLanguage,
    fallbackLng: "fr",
    supportedLngs: ["fr", "ar-TN"],
    interpolation: {
      escapeValue: false,
    },
  });

  i18n.on("languageChanged", async (language) => {
    if (language !== "fr" && language !== "ar-TN") return;

    try {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch (error) {
      console.warn("Impossible de sauvegarder la langue:", error);
    }
  });
})();

export default i18n;
