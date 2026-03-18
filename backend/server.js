const express = require("express");
const cors = require("cors");
require("dotenv").config();
const path = require("path");

const connectDB = require("./db");
const authRoutes = require("./routes/auth");
const cowRoutes = require("./routes/cow");
const scanRoutes = require("./routes/scan");
const userRoutes = require("./routes/user");

const app = express();

/* CONNECT DATABASE */
connectDB();

/* MIDDLEWARE */
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
}));

app.use(express.json());

/* STATIC FOLDER FOR IMAGES */
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ROUTES */
app.use("/api/auth", authRoutes);
app.use("/api/cow", cowRoutes);
app.use("/api/scan", scanRoutes);
app.use("/api/user", userRoutes);

/* ROOT ROUTE */
app.get("/", (req, res) => {
  res.send("API is running...");
});

/* START SERVER — port 5000 matches the frontend fetch calls */
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT} (all interfaces)`);
});