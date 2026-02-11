const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();


// ========================
// SEND OTP
// ========================
router.post("/send-otp", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    const existingUser = await User.findOne({ email });

    // ❌ If already registered
    if (existingUser && existingUser.password) {
      return res.status(400).json({
        message: "User already registered. Please login.",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiryTime = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

    let user;

    if (existingUser) {
      user = existingUser;
    } else {
      user = new User({ email });
    }

    user.otp = otp;
    user.otpExpiry = expiryTime;

    await user.save();

    res.json({ message: "OTP sent successfully" });

  } catch (err) {
    console.error("SEND OTP ERROR:", err);
    res.status(500).json({ message: "Failed to send OTP" });
  }
});


// ========================
// VERIFY OTP
// ========================
router.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user || user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (user.otpExpiry < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    // Clear OTP after verification
    user.otp = null;
    user.otpExpiry = null;

    await user.save();

    res.json({ message: "OTP verified successfully" });

  } catch (err) {
    console.error("VERIFY OTP ERROR:", err);
    res.status(500).json({ message: "Verification failed" });
  }
});

// ========================
// SIGNUP ROUTE
// ========================
router.post("/signup", async (req, res) => {
  const { name, mobile, email, location, role, password } = req.body;

  if (!name || !mobile || !email || !location || !role || !password) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  try {
    const existingUser = await User.findOne({ email });

    // ❌ No OTP record found
    if (!existingUser) {
      return res.status(400).json({
        message: "Please verify OTP first.",
      });
    }

    // ❌ Already fully registered
    if (existingUser.password) {
      return res.status(400).json({
        message: "User already registered. Please login.",
      });
    }

    // ❌ OTP not verified yet
    if (existingUser.otp || existingUser.otpExpiry) {
      return res.status(400).json({
        message: "Please verify OTP first.",
      });
    }

    // 🔐 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Complete registration
    existingUser.name = name;
    existingUser.mobile = mobile;
    existingUser.location = location;
    existingUser.role = role;
    existingUser.password = hashedPassword;

    await existingUser.save();

    // 🔐 Generate JWT
    const token = jwt.sign(
      {
        id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: existingUser._id,
        name: existingUser.name,
        email: existingUser.email,
        role: existingUser.role,
      },
    });

  } catch (err) {
    console.error("SIGNUP ERROR:", err);
    res.status(500).json({
      message: "Signup failed",
    });
  }
});


// ========================
// LOGIN ROUTE
// ========================
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  try {
    const user = await User.findOne({ email });

    // ❌ Email not found
    if (!user || !user.password) {
      return res.status(404).json({
        message: "User not signed in, please sign up",
      });
    }

    // 🔐 Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // 🔐 Generate JWT
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({
      message: "Login failed",
    });
  }
});


// ========================
// TEST ROUTE
// ========================
router.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
});



module.exports = router;
