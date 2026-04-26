import { apiBase } from "../utils/image";

export async function translateTexts({ texts, target, source }) {
  const response = await fetch(`${apiBase}/translate/text`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      texts,
      target,
      source,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Automatic translation failed");
  }

  return Array.isArray(data.translations) ? data.translations : [];
}
