const express = require("express");
const Cow = require("../models/Cow");
const User = require("../models/User");
const Scan = require("../models/Scan");
const multer = require("multer");
const path = require("path");
const { PythonShell } = require("python-shell");

const router = express.Router();


  /* ================= DETECT COW IN IMAGE ================= */
  const detectCow = (imgPath) => {
  return new Promise((resolve, reject) => {

    PythonShell.run(
      "ai/check_cow.py",
      { args: [imgPath] },
      (err, results) => {

        if (err) return reject(err);

        resolve(results[0]);
      }
    );

  });
};

/* ================= MULTER CONFIG ================= */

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

      console.log("FILES:", req.files);
      console.log("BODY:", req.body);

      const {
        userId,
        cowName,
        gender,
        milkProduction,
        dateOfBirth,
        vaccinationsDone,
        vaccinationsPending,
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
     const photoFile = req.files?.photo?.[0]?.filename;

if (photoFile) {

  const result = await detectCow(`uploads/${photoFile}`);

  if (result === "NO_COW") {

    return res.status(400).json({
      message: "Upload cow image only"
    });

  }

}
const newCow = new Cow({
  owner: user._id,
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


      await newCow.save();

      res.status(201).json(newCow);

    } catch (err) {

      console.error("ADD COW ERROR:", err);
      res.status(500).json({ message: "Failed to add cow" });

    }
  }
);


/* ================= CHECK IMAGE VALIDITY ================= */
const checkImage = (imgPath) => {
  return new Promise((resolve, reject) => {

    PythonShell.run(
      "ai/check_image.py",
      { args: [imgPath] },
      (err, results) => {

        if (err) return reject(err);

        resolve(results[0]); // VALID or INVALID
      }
    );

  });
};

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

/* ================= GET SINGLE COW ================= */

router.get("/:id", async (req, res) => {

  try {

    const cow = await Cow.findById(req.params.id);

    if (!cow) {
      return res.status(404).json({ message: "Cow not found" });
    }

    res.json(cow);

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Server error" });

  }

});

/* ================= DELETE COW ================= */

router.delete("/:id", async (req, res) => {

  try {

    const cowId = req.params.id;

    const cow = await Cow.findById(cowId);

    if (!cow) {
      return res.status(404).json({ message: "Cow not found" });
    }

    // delete cow
    await Cow.findByIdAndDelete(cowId);

    // delete scans related to that cow
    await Scan.deleteMany({ cowId: cowId });

    res.status(200).json({
      message: "Cow deleted successfully"
    });

  } catch (err) {

    console.error("DELETE COW ERROR:", err);
    res.status(500).json({
      message: "Delete failed"
    });

  }
 

});



module.exports = router;