const express = require("express");
const Cow = require("../models/Cow");
const User = require("../models/User");
const multer = require("multer");
const path = require("path");

const router = express.Router();

// ---------- MULTER CONFIG ----------

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

/* ================= ADD COW ================= */
router.post(
  "/add",
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "healthReport", maxCount: 1 },
  ]),
  async (req, res) => {
  try {
       console.log("FILES:", req.files);   // 👈 ADD HERE
    console.log("BODY:", req.body);     // 👈 ALSO ADD THIS

    const {
      userId,
      cowName,
      gender,
      milkProduction,
      dateOfBirth,
      vaccinationsDone,
      vaccinationsPending,
      healthReport,
    } = req.body;

if (
  !userId ||
  !cowName ||
  !gender ||
  !dateOfBirth ||
  vaccinationsDone === undefined ||
  vaccinationsPending === undefined
) {
  return res.status(400).json({
    message: "Required fields missing",
  });
}


    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const dob = new Date(dateOfBirth);
    const today = new Date();

    let years = today.getFullYear() - dob.getFullYear();
    let months = today.getMonth() - dob.getMonth();

    if (months < 0) {
      years--;
      months += 12;
    }

    const newCow = new Cow({
      owner: user._id,
      ownerName: user.name,
      cowName,
      gender,
milkProduction: gender === "Female" ? Number(milkProduction) : 0,

      dateOfBirth: new Date(dateOfBirth),
      ageYears: years,
      ageMonths: months,
vaccinationsDone: Math.max(0, Number(vaccinationsDone) || 0),
vaccinationsPending: Math.max(0, Number(vaccinationsPending) || 0),

      photo: req.files?.photo ? req.files.photo[0].filename : null,
healthReport: req.files?.healthReport
  ? req.files.healthReport[0].filename
  : null,
    }); 

    await newCow.save();

    res.status(201).json(newCow);

  } catch (err) {
    console.error("ADD COW ERROR:", err);
    res.status(500).json({ message: "Failed to add cow" });
  }
});

/* ================= GET USER COWS ================= */
router.get("/user/:userId", async (req, res) => {
  try {
    console.log("Fetching cows for:", req.params.userId);

    const cows = await Cow.find({
      owner: req.params.userId,
    });

    res.status(200).json(cows);

  } catch (err) {
    console.error("FETCH COWS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch cows" });
  }
});

module.exports = router;
