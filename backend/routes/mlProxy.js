const express = require("express");
const router = express.Router();
const fetch = require("node-fetch");
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

const ML_SERVICE_BASE =
  (process.env.ML_SERVICE_BASE || "https://cdmore-lsd-guard.hf.space").replace(/\/+$/, "");
 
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
    const hfResponse = await fetch(
      `${ML_SERVICE_BASE}/predict`,
      {
        method: "POST",
        body: form,
        headers: form.getHeaders(),
        timeout: 120000 // 2 minute timeout for model inference
      }
    );
 
    console.log(`📥 HF Response Status: ${hfResponse.status}`);
 
    if (!hfResponse.ok) {
      const errorText = await hfResponse.text();
      console.error("❌ HF Error:", errorText);
      return res.status(hfResponse.status).json({
        detail: `HF Spaces error: ${hfResponse.statusText}`,
        message: errorText || "ML service returned an error"
      });
    }
 
    const mlData = await hfResponse.json();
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
