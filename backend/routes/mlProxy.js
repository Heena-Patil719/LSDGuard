const express = require("express");
const os = require("os");
const path = require("path");
const fs = require("fs/promises");
const axios = require("axios");
const multer = require("multer");
const { PythonShell } = require("python-shell");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const ML_SERVICE_BASE =
  (process.env.ML_SERVICE_BASE || "https://cdmore-lsd-guard.hf.space").replace(/\/+$/, "");

const BACKEND_DIR = path.join(__dirname, "..");
const COW_CHECK_DIR = path.join(BACKEND_DIR, "ai");
const COW_CHECK_SCRIPT = "check_cow.py";

const runCowDetector = async (file) => {
  const tempPath = path.join(
    os.tmpdir(),
    `lsdguard-cow-${Date.now()}-${Math.random().toString(36).slice(2)}-${file.originalname}`,
  );

  try {
    await fs.writeFile(tempPath, file.buffer);

    const output = await PythonShell.run(COW_CHECK_SCRIPT, {
      args: [tempPath],
      scriptPath: COW_CHECK_DIR,
      pythonOptions: ["-u"],
    });

    const lastLine = Array.isArray(output) && output.length
      ? String(output[output.length - 1]).trim()
      : "";

    return lastLine === "COW_DETECTED";
  } finally {
    await fs.unlink(tempPath).catch(() => {});
  }
};

// Proxy endpoint for ML predictions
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

    const images = req.files;
    const detectionResults = await Promise.all(
      images.map(async (file) => ({
        file,
        isCow: await runCowDetector(file),
      })),
    );

    const cowImages = detectionResults
      .filter((result) => result.isCow)
      .map((result) => result.file);

    console.log("Cow-detected images:", cowImages.length);

    if (cowImages.length < 2) {
      return res.status(400).json({
        detail: "Add cow images only.",
        message: "Add cow images only.",
        validation_scores: detectionResults.map((result) => ({
          file: result.file.originalname,
          valid: result.isCow,
        })),
      });
    }

    const FormData = require("form-data");
    const form = new FormData();

    cowImages.forEach((file, index) => {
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
      const errorText =
        typeof hfResponse.data === "string"
          ? hfResponse.data
          : JSON.stringify(hfResponse.data || {});

      console.error("HF Error:", errorText);

      return res.status(hfResponse.status).json({
        detail:
          upstreamDetail ||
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
