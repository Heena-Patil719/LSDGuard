const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

/* ================= SIGNUP ROUTE ================= */
router.post("/signup", async (req, res) => {
  console.log("REQ BODY 👉", req.body);

  const { name, mobile, email, location, role, password } = req.body;

  if (!name || !mobile || !email || !location || !role || !password) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  try {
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

/* ================= LOGIN ROUTE ================= */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    res.status(200).json({
      message: "Login successful",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (err) {
    console.error("LOGIN ERROR 👉", err);
    res.status(500).json({
      message: "Login failed",
    });
  }
});

/* ================= TEST ROUTE ================= */
router.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

module.exports = router;
