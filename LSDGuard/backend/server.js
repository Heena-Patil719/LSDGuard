const express = require("express");
const cors = require("cors");
require("dotenv").config();
const mongoose = require("mongoose");

const connectDB = require("./db");
const authRoutes = require("./routes/auth");

const app = express();

// Connect DB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());


app.use("/api/auth", require("./routes/auth"));


// Routes
app.use("/api/auth", authRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Start server
const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Atlas connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
