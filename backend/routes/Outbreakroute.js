// GET  /user/outbreak-data
// POST /user/save-location

const express = require("express");
const router  = express.Router();
const axios   = require("axios");
const User    = require("../models/User");
const Cow     = require("../models/Cow");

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

// ─── POST /user/save-location ─────────────────────────────────────────────────
router.post("/save-location", async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const userId = req.user._id;
    if (!lat || !lng) return res.status(400).json({ message: "lat and lng required" });
    await User.findByIdAndUpdate(userId, { lat, lng });
    res.json({ message: "Location saved" });
  } catch (err) {
    console.error("save-location error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ─── GET /user/outbreak-data ──────────────────────────────────────────────────
router.get("/outbreak-data", async (req, res) => {
  try {
    const farmers = await User.find({ role: "Farmer" }).select(
      "name email mobile location lat lng"
    );

    const result = await Promise.all(
      farmers.map(async (farmer) => {
        // 1️⃣ GPS coords — saved or geocoded
        let lat = farmer.lat;
        let lng = farmer.lng;
        if (!lat || !lng) {
          const coords = await geocodeLocation(farmer.location);
          if (coords) { lat = coords.lat; lng = coords.lng; }
        }

        // 2️⃣ Fetch cows
        const cows = await Cow.find({ owner: farmer._id }).select(
          "cowName gender ageYears ageMonths healthReport"
        );

        const cowDetails = cows.map((c) => ({
          cowName:   c.cowName,
          gender:    c.gender,
          ageYears:  c.ageYears  || 0,
          ageMonths: c.ageMonths || 0,
          hasLSD: c.healthReport
            ? c.healthReport.toLowerCase().includes("lsd")
            : false,
        }));

        const totalCows = cowDetails.length;
        const lsdCows   = cowDetails.filter((c) => c.hasLSD).length;

        // 3️⃣ % of herd infected
        const lsdPercent = totalCows > 0
          ? Math.round((lsdCows / totalCows) * 100)
          : 0;

        return {
          _id:        farmer._id,
          name:       farmer.name,
          email:      farmer.email,
          mobile:     farmer.mobile,
          location:   farmer.location,
          lat,
          lng,
          totalCows,
          lsdCows,
          lsdPercent,   // ← e.g. 33 means 33% of cows have LSD
          cowDetails,
        };
      })
    );

    res.json(result.filter((f) => f.lat && f.lng));
  } catch (err) {
    console.error("outbreak-data error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;