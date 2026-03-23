import { apiBase, fileBase } from "../utils/image";

const ML_API_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_ML_API) ||
  `${fileBase.replace(/:5000$/, ":8000")}`;

const API_BASE = apiBase;

export async function predictLSD(image1, image2, image3) {
  const formData = new FormData();
  formData.append("image1", image1);
  formData.append("image2", image2);
  formData.append("image3", image3);

  const response = await fetch(`${ML_API_URL}/predict`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.detail || data.message || "Prediction failed");
  }

  return response.json();
}

export async function getCow(cowId) {
  const response = await fetch(`${API_BASE}/cow/${cowId}`);

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Failed to fetch cow");
  }

  return response.json();
}

export async function getCowScans(cowId) {
  const response = await fetch(`${API_BASE}/scan/cow/${cowId}`);

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Failed to fetch cow scans");
  }

  return response.json();
}
