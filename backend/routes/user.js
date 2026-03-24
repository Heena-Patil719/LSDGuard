const express = require("express");
const router = express.Router();
const User = require("../models/User");
const multer = require("multer");
const path = require("path");
const Cow = require("../models/Cow");
const Scan = require("../models/Scan");
const axios = require("axios");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, "profile_" + Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// ─── Geocode cache ────────────────────────────────────────────────────────────
const geocodeCache = {};
async function geocodeLocation(locationString) {
  if (!locationString) return null;
  if (geocodeCache[locationString]) return geocodeCache[locationString];
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationString)}&format=json&limit=1`;
    const { data } = await axios.get(url, {
      headers: { "User-Agent": "LSD-Outbreak-App/1.0" },
      timeout: 5000,
    });
    if (data && data.length > 0) {
      const coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      geocodeCache[locationString] = coords;
      return coords;
    }
  } catch (err) {
    console.error("Geocode error for:", locationString, err.message);
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// ⚠️  SPECIFIC ROUTES MUST COME BEFORE /:id
//     otherwise /:id matches "outbreak-data" and "save-location" too!
// ─────────────────────────────────────────────────────────────────────────────

// 🌍 GET /api/user/outbreak-data
router.get("/outbreak-data", async (req, res) => {
  try {
    const farmers = await User.find({ role: "Farmer" }).select(
      "name email mobile location lat lng"
    );

    const result = await Promise.all(
      farmers.map(async (farmer) => {
        // 1️⃣ GPS coords — saved or geocoded from location string
        let lat = farmer.lat;
        let lng = farmer.lng;
        if (!lat || !lng) {
          const coords = await geocodeLocation(farmer.location);
          if (coords) { lat = coords.lat; lng = coords.lng; }
        }

        // 2️⃣ Fetch this farmer's cows
        const cows = await Cow.find({ owner: farmer._id }).select(
          "cowName gender ageYears ageMonths"
        );
        const cowIds = cows.map((cow) => cow._id);
        const scans = cowIds.length
          ? await Scan.find({
              cowId: { $in: cowIds },
              lsd_percent: { $gt: 50 },
            }).select("cowId lsd_percent")
          : [];
        const affectedCowIds = new Set(
          scans.map((scan) => scan.cowId.toString())
        );

        const cowDetails = cows.map((c) => ({
          cowName:   c.cowName,
          gender:    c.gender,
          ageYears:  c.ageYears  || 0,
          ageMonths: c.ageMonths || 0,
          // A cow is affected if any scan crosses the 50% LSD threshold.
          hasLSD: affectedCowIds.has(c._id.toString()),
        }));

        const totalCows  = cowDetails.length;
        const lsdCows    = cowDetails.filter((c) => c.hasLSD).length;
        const lsdPercent = totalCows > 0
          ? Math.round((lsdCows / totalCows) * 100)
          : 0;

        return {
          _id:        farmer._id,
          name:       farmer.name,
          location:   farmer.location,
          lat,
          lng,
          totalCows,
          lsdCows,
          lsdPercent,
          cowDetails,
        };
      })
    );

    // Only return farmers where we have coordinates
    res.json(result.filter((f) => f.lat && f.lng));
  } catch (err) {
    console.error("outbreak-data error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// 📍 POST /api/user/save-location
// Body: { userId, lat, lng }
router.post("/save-location", async (req, res) => {
  try {
    const { userId, lat, lng } = req.body;
    if (!userId || !lat || !lng)
      return res.status(400).json({ message: "userId, lat and lng required" });

    await User.findByIdAndUpdate(userId, { lat, lng });
    res.json({ message: "Location saved" });
  } catch (err) {
    console.error("save-location error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ─── GET /api/user/:id  ── must stay AFTER specific routes above ──────────────
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to fetch user" });
  }
});

// ─── PUT /api/user/update/:id ─────────────────────────────────────────────────
router.put("/update/:id", upload.single("profileImage"), async (req, res) => {
  try {
    const updateData = {
      name:     req.body.name,
      mobile:   req.body.mobile,
      email:    req.body.email,
      location: req.body.location,
      role:     req.body.role,
    };
    if (req.file) updateData.profileImage = req.file.filename;

    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Update Failed" });
  }
});

module.exports = router;
