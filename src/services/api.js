const ML_API_URL = "http://localhost:8000";
const NODE_API_URL = "http://localhost:3000/api";

export async function predictLSD(image1, image2, image3) {
  const formData = new FormData();
  formData.append("image1", image1);
  formData.append("image2", image2);
  formData.append("image3", image3);

  const response = await fetch(`${ML_API_URL}/predict`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) throw new Error("Prediction failed");
  return response.json();
  // Returns: { lsd_percent, per_image: [%, %, %], severity }
}

export async function getCow(cowId) {
  const response = await fetch(`${NODE_API_URL}/cow/${cowId}`);

  if (!response.ok) {
    throw new Error("Failed to fetch cow");
  }

  return response.json();
}

export async function getCowScans(cowId) {
  const response = await fetch(`${NODE_API_URL}/scan/cow/${cowId}`);

  if (!response.ok) {
    throw new Error("Failed to fetch cow scans");
  }

  return response.json();
}
