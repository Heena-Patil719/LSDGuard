import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { availableLanguages, translations } from "./translations";

const resources = availableLanguages.reduce((acc, { code }) => {
  acc[code] = {
    translation: translations[code] || translations.en,
  };
  return acc;
}, {});

const savedLanguage =
  typeof window !== "undefined" ? window.localStorage.getItem("language") : null;

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: savedLanguage || "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
    returnNull: false,
  });
}

export default i18n;
