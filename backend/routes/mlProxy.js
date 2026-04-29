const express = require("express");
const axios = require("axios");
const multer = require("multer");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const ML_SERVICE_BASE =
  (process.env.ML_SERVICE_BASE || "https://cdmore-lsd-guard.hf.space").replace(/\/+$/, "");

router.post("/predict", upload.array("images"), async (req, res) => {
  try {
    console.log("ML Proxy: Received prediction request");
    console.log("Files received:", Array.isArray(req.files) ? req.files.length : 0);

    if (!Array.isArray(req.files) || req.files.length < 2) {
      return res.status(400).json({
        detail: "Upload at least 2 images.",
        message: "Upload at least 2 images.",
      });
    }

    const FormData = require("form-data");
    const form = new FormData();

    req.files.forEach((file, index) => {
      console.log(`Forwarding [${index + 1}] ${file.originalname}`);
      form.append("images", file.buffer, file.originalname);
    });

    const hfResponse = await axios.post(`${ML_SERVICE_BASE}/predict`, form, {
      headers: form.getHeaders(),
      timeout: 120000,
      validateStatus: () => true,
    });

    console.log("HF Response Status:", hfResponse.status);

    if (hfResponse.status < 200 || hfResponse.status >= 300) {
      const upstreamDetail =
        typeof hfResponse.data === "object" && hfResponse.data
          ? hfResponse.data.detail || hfResponse.data.message || null
          : null;
      const normalizedDetail =
        ["Plz put cow images only.", "Please upload cow images only."].includes(
          upstreamDetail || ""
        )
          ? "Please upload cow images only."
          : upstreamDetail;
      const errorText =
        typeof hfResponse.data === "string"
          ? hfResponse.data
          : JSON.stringify(hfResponse.data || {});

      console.error("HF Error:", errorText);

      return res.status(hfResponse.status).json({
        detail:
          normalizedDetail ||
          `HF Spaces error: ${hfResponse.statusText || "Request failed"}`,
        message: errorText || "ML service returned an error",
      });
    }

    res.json(hfResponse.data);
  } catch (error) {
    console.error("ML Proxy Error:", error.message);
    console.error("Stack:", error.stack);

    res.status(500).json({
      detail: error.message || "ML prediction service failed",
      message: `Could not reach ML service: ${error.message}`,
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

module.exports = router;
