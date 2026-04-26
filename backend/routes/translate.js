const express = require("express");
const axios = require("axios");

const router = express.Router();

const translationCache = new Map();

function normalizeTexts(input) {
  if (Array.isArray(input)) {
    return input.map((item) => String(item || "").trim()).filter(Boolean);
  }

  if (typeof input === "string" && input.trim()) {
    return [input.trim()];
  }

  return [];
}

router.post("/text", async (req, res) => {
  const target = String(req.body?.target || "").trim().toLowerCase();
  const source = String(req.body?.source || "").trim().toLowerCase();
  const texts = normalizeTexts(req.body?.texts);

  if (!target) {
    return res.status(400).json({ message: "Target language is required" });
  }

  if (texts.length === 0) {
    return res.json({ translations: [] });
  }

  if (target === "en") {
    return res.json({ translations: texts });
  }

  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      message: "Google Translate is not configured on the server",
    });
  }

  try {
    const results = new Array(texts.length);
    const missingTexts = [];
    const missingIndexes = [];

    texts.forEach((text, index) => {
      const cacheKey = `${source || "auto"}:${target}:${text}`;
      const cached = translationCache.get(cacheKey);

      if (cached) {
        results[index] = cached;
        return;
      }

      missingTexts.push(text);
      missingIndexes.push(index);
    });

    if (missingTexts.length > 0) {
      const response = await axios.post(
        `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`,
        {
          q: missingTexts,
          target,
          ...(source ? { source } : {}),
          format: "text",
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 10000,
        },
      );

      const translatedItems = response.data?.data?.translations || [];

      missingTexts.forEach((text, offset) => {
        const translatedText = translatedItems[offset]?.translatedText || text;
        const index = missingIndexes[offset];
        const cacheKey = `${source || "auto"}:${target}:${text}`;
        translationCache.set(cacheKey, translatedText);
        results[index] = translatedText;
      });
    }

    res.json({ translations: results });
  } catch (error) {
    console.error("translate/text error:", error.response?.data || error.message);
    res.status(500).json({
      message: "Automatic translation failed",
    });
  }
});

module.exports = router;
