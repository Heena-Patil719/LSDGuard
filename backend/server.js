const express = require("express");
const cors = require("cors");
const helmet = require("helmet"); // ✅ NEW
require("dotenv").config();
const path = require("path");

const connectDB = require("./db");
const authRoutes = require("./routes/auth");
const cowRoutes = require("./routes/cow");
const scanRoutes = require("./routes/scan");
const userRoutes = require("./routes/user");
const app = express();
const axios = require("axios");
const mlProxyRoutes = require("./routes/mlProxy");

/* CONNECT DATABASE */
connectDB();


// Add this route BEFORE module.exports
app.post("/api/scan/predict", async (req, res) => {
  try {
    const formData = new FormData();
    // Forward files from frontend to HF Spaces
    for (const [key, file] of Object.entries(req.files || {})) {
      formData.append("images", file);
    }
    // Call HF Spaces from backend (no CORS issues)
    const response = await axios.post(
      "https://huggingface.co/spaces/cdmore/lsd_guard/api/predict",
      formData,
      {
        headers: formData.getHeaders()
      }
    );
    res.json(response.data);
  } catch (error) {
    console.error("ML API error:", error.message);
    res.status(500).json({ 
      detail: error.message || "ML prediction failed" 
    });
  }
});
/* MIDDLEWARE */
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
); // ✅ allow frontend on a different origin/port to load uploaded images

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
}));

app.use(express.json());

/* STATIC FOLDER FOR IMAGES */
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    setHeaders: (res) => {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      res.setHeader("Access-Control-Allow-Origin", "*");
    },
  })
);

/* ROUTES */
app.use("/api/auth", authRoutes);
app.use("/api/cow", cowRoutes);
app.use("/api/scan", scanRoutes);
app.use("/api/user", userRoutes);
app.use("/api/scan", mlProxyRoutes);

/* ROOT ROUTE */
app.get("/", (req, res) => {
  res.send("API is running...");
});

/* START SERVER — port 5000 matches the frontend fetch calls */
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT} (all interfaces)`);
});
