const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

// SIGNUP ROUTE
router.post("/signup", async (req, res) => {
  console.log("REQ BODY 👉", req.body);

  const { name, mobile, email, location, role, password } = req.body;

  // 🔐 REQUIRED FIELD CHECK
  if (!name || !mobile || !email || !location || !role || !password) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  try {
    console.log("PASSWORD RECEIVED 👉", password ? "YES" : "NO");

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      mobile,
      email,
      location,
      role,
      password: hashedPassword,
    });

    await user.save();
    console.log("USER SAVED ✅");

    res.status(201).json({
      message: "User registered successfully",
    });
  } catch (err) {
    console.error("SIGNUP ERROR 👉", err);
    res.status(500).json({
      message: "Signup failed",
    });
  }
});


// TEST ROUTE
router.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

module.exports = router;
