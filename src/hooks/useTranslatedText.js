import { useEffect, useMemo, useState } from "react";
import { translateTexts } from "../services/translation";
import { useLanguage } from "../context/useLanguage";

const translationCache = new Map();

function buildCacheKey(language, text) {
  return `${language}:${text}`;
}

function shallowEqualObjects(left, right) {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);

  if (leftKeys.length !== rightKeys.length) {
    return false;
  }

  return leftKeys.every((key) => left[key] === right[key]);
}

export function useTranslatedText(text, options = {}) {
  const translations = useTranslatedTexts([text], options);
  return translations[0] || text || "";
}

export function useTranslatedTexts(texts = [], options = {}) {
  const { language } = useLanguage();
  const [translatedMap, setTranslatedMap] = useState({});
  const enabled = options.enabled !== false;
  const source = options.source || "";

  const normalizedTexts = useMemo(
    () =>
      Array.from(
        new Set(
          (texts || [])
            .map((item) => String(item || "").trim())
            .filter(Boolean),
        ),
      ),
    [texts],
  );
  const normalizedTextsKey = useMemo(() => normalizedTexts.join("||"), [normalizedTexts]);

  useEffect(() => {
    let cancelled = false;

    if (!enabled || language === "en" || normalizedTexts.length === 0) {
      setTranslatedMap((current) => (Object.keys(current).length ? {} : current));
      return undefined;
    }

    const cachedEntries = {};
    const missingTexts = [];

    normalizedTexts.forEach((text) => {
      const cacheKey = buildCacheKey(language, text);
      const cached = translationCache.get(cacheKey);

      if (cached) {
        cachedEntries[text] = cached;
      } else {
        missingTexts.push(text);
      }
    });

    setTranslatedMap((current) =>
      shallowEqualObjects(current, cachedEntries) ? current : cachedEntries,
    );

    if (missingTexts.length === 0) {
      return undefined;
    }

    translateTexts({
      texts: missingTexts,
      target: language,
      source,
    })
      .then((translations) => {
        if (cancelled) return;

        const nextEntries = { ...cachedEntries };

        missingTexts.forEach((text, index) => {
          const translatedText = translations[index] || text;
          translationCache.set(buildCacheKey(language, text), translatedText);
          nextEntries[text] = translatedText;
        });

        setTranslatedMap((current) =>
          shallowEqualObjects(current, nextEntries) ? current : nextEntries,
        );
      })
      .catch((error) => {
        console.error("Dynamic translation failed:", error);
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, language, normalizedTextsKey, source]);

  return texts.map((text) => {
    const normalized = String(text || "").trim();
    if (!normalized || language === "en" || !enabled) return text || "";
    return translatedMap[normalized] || text || "";
  });
}
