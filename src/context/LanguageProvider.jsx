import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { LanguageContext } from "./languageContext";
import { availableLanguages } from "../i18n/translations";
import "../i18n";

export function LanguageProvider({ children }) {
  const supportedLanguages = new Set(availableLanguages.map((item) => item.code));
  const initialLanguage = localStorage.getItem("language") || "en";
  const [language, setLanguageState] = useState(
    supportedLanguages.has(initialLanguage) ? initialLanguage : "en",
  );

  const setLanguage = (nextLanguage) => {
    const safeLanguage = supportedLanguages.has(nextLanguage) ? nextLanguage : "en";
    setLanguageState(safeLanguage);
    localStorage.setItem("language", safeLanguage);
  };

  const { t: i18nT, i18n } = useTranslation();

  useEffect(() => {
    if (i18n.language !== language) {
      i18n.changeLanguage(language);
    }
    document.documentElement.lang = language;
  }, [i18n, language]);

  const value = useMemo(() => {
    const t = (key, fallback = key, params = {}) =>
      i18nT(key, {
        ...params,
        defaultValue: fallback,
      });

    const translateCowName = (name) =>
      typeof name === "string" && name.trim() ? name.trim() : t("common.cow");

    return {
      language,
      setLanguage,
      availableLanguages,
      t,
      translateCowName,
    };
  }, [i18nT, language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
