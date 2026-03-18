const express = require("express");
const router = express.Router();
const User = require("../models/User");
const multer = require("multer");
const path = require("path");


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, "profile_" + Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to fetch user" });
  }
});

router.put("/update/:id", upload.single("profileImage"), async (req, res) => {
  try {

    const updateData = {
      name: req.body.name,
      mobile: req.body.mobile,
      email: req.body.email,
      location: req.body.location,
      role: req.body.role
    };

    if (req.file) {
      updateData.profileImage = req.file.filename;
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    res.json(user);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Update Failed" });
  }
});

module.exports = router;
