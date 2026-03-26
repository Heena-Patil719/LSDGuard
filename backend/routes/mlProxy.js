const express = require("express");

const router = express.Router();

const axios = require("axios");
 
// Proxy endpoint: frontend calls this, backend calls HF Spaces

router.post("/predict", async (req, res) => {

  try {

    console.log("Received prediction request");

    console.log("Files:", Object.keys(req.files || {}));
 
    // Create FormData to forward to HF Spaces

    const FormData = require("form-data");

    const form = new FormData();
 
    // Add all uploaded image files

    if (req.files && req.files.images) {

      const images = Array.isArray(req.files.images)

        ? req.files.images

        : [req.files.images];
 
      images.forEach((file) => {

        form.append("images", file.data, file.name);

      });

    }
 
    console.log("Forwarding to HF Spaces...");
 
    // Call HF Spaces backend (no CORS issues backend-to-backend)

    const response = await axios.post(

      "https://huggingface.co/spaces/cdmore/LSDGUARD/api/predict",

      form,

      {

        headers: form.getHeaders(),

        timeout: 60000, // 60 second timeout for slow model

      }

    );
 
    console.log("ML response received:", response.data);

    res.json(response.data);

  } catch (error) {

    console.error("ML Proxy Error:", error.message);

    res.status(500).json({

      detail: error.message || "ML prediction service failed",

      message: error.message || "Could not reach ML service",

    });

  }

});
 
module.exports = router;
 

 