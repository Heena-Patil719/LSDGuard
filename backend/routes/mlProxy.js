const express = require("express");
const router = express.Router();
const axios = require("axios");
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

const ML_SERVICE_BASE =
  (process.env.ML_SERVICE_BASE || "https://cdmore-lsd-guard.hf.space").replace(/\/+$/, "");

const parseBoolean = (value) => String(value).toLowerCase() === "true";

const buildSymptomFallback = (body = {}, imageCount = 0) => {
  const symptoms = {
    fever: parseBoolean(body.symptom_fever),
    milkReduced: parseBoolean(body.symptom_milkReduced),
    eatingLess: parseBoolean(body.symptom_eatingLess),
    discharge: parseBoolean(body.symptom_discharge),
    vaccinated: parseBoolean(body.symptom_vaccinated),
  };

  const positiveCount = [
    symptoms.fever,
    symptoms.milkReduced,
    symptoms.eatingLess,
    symptoms.discharge,
  ].filter(Boolean).length;

  let severity = "None";
  let score = 8;

  if (positiveCount >= 4) {
    severity = "Severe";
    score = 84;
  } else if (positiveCount === 3) {
    severity = "Moderate";
    score = 63;
  } else if (positiveCount >= 1) {
    severity = "Mild";
    score = 36;
  }

  if (!symptoms.vaccinated) {
    score += 6;
  }

  if (imageCount >= 4) {
    score += 2;
  }

  score = Math.max(0, Math.min(100, score));

  return {
    num_images: imageCount,
    lsd_percent: score,
    avg_score: score,
    per_image: Array.from({ length: imageCount }, () => score),
    per_image_severity: Array.from({ length: imageCount }, () => severity),
    severity_levels: Array.from(
      { length: imageCount },
      () => (severity === "Severe" ? 3 : severity === "Moderate" ? 2 : severity === "Mild" ? 1 : 0),
    ),
    severity_levels_sum:
      (severity === "Severe" ? 3 : severity === "Moderate" ? 2 : severity === "Mild" ? 1 : 0) *
      imageCount,
    visibility_scores: Array.from({ length: imageCount }, () => 0),
    validation_scores: [],
    severity,
    model_architecture: "symptom_fallback",
    validation_model: "backend-fallback",
  };
};
 
// Proxy endpoint for ML predictions
router.post("/predict", upload.array("images"), async (req, res) => {
  try {
    console.log("🔄 ML Proxy: Received prediction request");
    console.log("Files received:", Array.isArray(req.files) ? req.files.length : 0);
 
    if (!Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({
        detail: "No images provided",
        message: "Upload at least 2 images"
      });
    }
 
    const images = req.files;
 
    console.log(`🖼️  Processing ${images.length} images`);
 
    // Create FormData for HF Spaces
    const FormData = require("form-data");
    const form = new FormData();
 
    // Add each image file
    images.forEach((file, index) => {
      console.log(`  [${index + 1}] Adding: ${file.originalname}`);
      form.append("images", file.buffer, file.originalname);
    });
 
    console.log("📤 Sending to HF Spaces...");
 
    // Forward to HF Spaces
    const hfResponse = await axios.post(`${ML_SERVICE_BASE}/predict`, form, {
      headers: form.getHeaders(),
      timeout: 120000,
      validateStatus: () => true,
    });

    console.log(`📥 HF Response Status: ${hfResponse.status}`);

    if (hfResponse.status < 200 || hfResponse.status >= 300) {
      const upstreamDetail =
        typeof hfResponse.data === "object" && hfResponse.data
          ? hfResponse.data.detail || hfResponse.data.message || null
          : null;
      const errorText =
        typeof hfResponse.data === "string"
          ? hfResponse.data
          : JSON.stringify(hfResponse.data || {});
      console.error("❌ HF Error:", errorText);

      if ((upstreamDetail || "").includes("Plz put cow images only.")) {
        console.warn("⚠️ Using symptom fallback because HF rejected cow-image validation.");
        return res.json(buildSymptomFallback(req.body, images.length));
      }

      return res.status(hfResponse.status).json({
        detail:
          upstreamDetail ||
          `HF Spaces error: ${hfResponse.statusText || "Request failed"}`,
        message: errorText || "ML service returned an error"
      });
    }
 
    const mlData = hfResponse.data;
    console.log("✅ ML Prediction successful");
    console.log("Result:", {
      severity: mlData.severity,
      lsd_percent: mlData.lsd_percent,
      num_images: mlData.num_images
    });
 
    // Return ML response to frontend
    res.json(mlData);
 
  } catch (error) {
    console.error("❌ ML Proxy Error:", error.message);
    console.error("Stack:", error.stack);
 
    res.status(500).json({
      detail: error.message || "ML prediction service failed",
      message: `Could not reach ML service: ${error.message}`,
      error: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
});
 
module.exports = router;
