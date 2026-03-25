import React, { useEffect, useMemo, useState } from "react";
import { LanguageContext } from "./languageContext";
import { availableLanguages, translations } from "../i18n/translations";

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

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo(() => {
    const t = (key, fallback = key, params = {}) => {
      const scoped = translations[language] || translations.en;
      const fromSelected = getNestedValue(scoped, key);
      const fromEnglish = getNestedValue(translations.en, key);
      const resolved =
        fromSelected !== undefined
          ? fromSelected
          : fromEnglish !== undefined
            ? fromEnglish
            : fallback;

      if (typeof resolved !== "string") return resolved;

      return Object.entries(params).reduce(
        (result, [paramKey, paramValue]) =>
          result.replaceAll(`{{${paramKey}}}`, String(paramValue)),
        resolved,
      );
    };

    const translateCowName = (name) => {
      const base = typeof name === "string" && name.trim() ? name.trim() : t("common.cow");
      const slug = slugify(base);
      return t(`cowNames.${slug}`, base);
    };

    return {
      language,
      setLanguage,
      availableLanguages,
      t,
      translateCowName,
    };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), obj);
}

function slugify(input) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "default";
}
