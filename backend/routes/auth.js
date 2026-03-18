const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

/* ================= SIGNUP ROUTE ================= */
router.post("/signup", async (req, res) => {
  console.log("REQ BODY 👉", req.body);

  let { name, mobile, email, location, role, password } = req.body;

  // normalize email
  email = email?.trim().toLowerCase();

  if (!name || !mobile || !email || !location || !role || !password) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  try {
    // check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    // hash password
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
  let { email, password } = req.body;

  // normalize email
  email = email?.trim().toLowerCase();

  console.log("Entered email 👉", req.body.email);
  console.log("Processed email 👉", email);

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  try {
    // DEBUG: show all users
    const allUsers = await User.find();
    console.log("All users 👉", allUsers.map(u => u.email));

    // find user
    const user = await User.findOne({ email });

    console.log("User found 👉", user);

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    // compare password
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
        mobile: user.mobile,
        email: user.email,
        location: user.location,
        role: user.role,
        profileImage: user.profileImage,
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