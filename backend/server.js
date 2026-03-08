const express = require("express");

const cors = require("cors");
require("dotenv").config();

const connectDB = require("./db");
const authRoutes = require("./routes/auth");
const cowRoutes = require("./routes/cow");

const app = express();
app.use("/uploads", express.static("uploads"));
// Connect DB
connectDB();

// 🔥 Middleware FIRST
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true,
}));

app.use(express.json());

app.use("/uploads", express.static("uploads"));


// 🔥 Routes AFTER middleware
app.use("/api/auth", authRoutes);
app.use("/api/cow", cowRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
