const express = require("express");
const router = express.Router();
const User = require("../models/User");
const upload = require("../config/multer");
const Cow = require("../models/Cow");
const Scan = require("../models/Scan");
const axios = require("axios");

const geocodeCache = {};

function toPercentScore(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < 0) return null;
  return numeric <= 1 ? numeric * 100 : numeric;
}

function getStateKey(location = "") {
  const normalized = String(location || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (normalized.length === 0) return null;
  return normalized[normalized.length - 1].toLowerCase();
}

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
      const coords = {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
      };
      geocodeCache[locationString] = coords;
      return coords;
    }
  } catch (err) {
    console.error("Geocode error for:", locationString, err.message);
  }
  return null;
}

router.get("/platform-stats", async (_req, res) => {
  try {
    const [farmerCount, scanCount, users, scanScores] = await Promise.all([
      User.countDocuments({ role: "Farmer" }),
      Scan.countDocuments(),
      User.find().select("location"),
      Scan.find().select("avg_score"),
    ]);

    const stateCount = new Set(
      users
        .map((user) => getStateKey(user.location))
        .filter(Boolean),
    ).size;

    const normalizedScores = scanScores
      .map((scan) => toPercentScore(scan.avg_score))
      .filter((score) => score !== null);

    const averageAccuracy = normalizedScores.length
      ? Math.round(
          normalizedScores.reduce((sum, score) => sum + score, 0) /
            normalizedScores.length,
        )
      : 0;

    res.json({
      farmers: farmerCount,
      scans: scanCount,
      states: stateCount,
      accuracy: averageAccuracy,
    });
  } catch (err) {
    console.error("platform-stats error:", err);
    res.status(500).json({ message: "Failed to fetch platform stats" });
  }
});

router.get("/outbreak-data", async (req, res) => {
  try {
    const farmers = await User.find({ role: "Farmer" }).select(
      "name email mobile location lat lng"
    );

    const result = await Promise.all(
      farmers.map(async (farmer) => {
        let lat = farmer.lat;
        let lng = farmer.lng;
        if (!lat || !lng) {
          const coords = await geocodeLocation(farmer.location);
          if (coords) {
            lat = coords.lat;
            lng = coords.lng;
          }
        }

        const cows = await Cow.find({ owner: farmer._id }).select(
          "cowName gender ageYears ageMonths"
        );
        const cowIds = cows.map((cow) => cow._id);
        const cowIdStrings = cowIds.map((id) => id.toString());
        const farmerIdString = farmer._id.toString();

        const scans = await Scan.find({
          $or: [
            { cowId: { $in: cowIds } },
            { cowId: { $in: cowIdStrings } },
            { cowId: farmer._id },
            { cowId: farmerIdString },
          ],
        }).select("cowId lsd_percent severity createdAt");

        const ownedCowIdSet = new Set(cowIdStrings);
        const directCowScans = [];
        const legacyFarmerScans = [];

        scans.forEach((scan) => {
          const scanCowId = scan.cowId?.toString();
          if (!scanCowId) return;
          if (ownedCowIdSet.has(scanCowId)) {
            directCowScans.push(scan);
          } else if (scanCowId === farmerIdString) {
            legacyFarmerScans.push(scan);
          }
        });

        const maxRiskByCowId = new Map();
        directCowScans.forEach((scan) => {
          const cowId = scan.cowId?.toString();
          if (!cowId) return;
          const risk = Number(scan.lsd_percent || 0);
          const prev = maxRiskByCowId.get(cowId) || 0;
          if (risk > prev) maxRiskByCowId.set(cowId, risk);
        });

        const unmatchedCows = cows.filter(
          (cow) => !maxRiskByCowId.has(cow._id.toString())
        );
        legacyFarmerScans
          .sort((a, b) => Number(b.lsd_percent || 0) - Number(a.lsd_percent || 0))
          .forEach((scan, index) => {
            const targetCow = unmatchedCows[index];
            if (!targetCow) return;
            maxRiskByCowId.set(
              targetCow._id.toString(),
              Number(scan.lsd_percent || 0)
            );
          });

        const cowDetails = cows.map((cow) => {
          const maxLsdPercent = maxRiskByCowId.get(cow._id.toString()) || 0;
          return {
            cowName: cow.cowName,
            gender: cow.gender,
            ageYears: cow.ageYears || 0,
            ageMonths: cow.ageMonths || 0,
            maxLsdPercent,
            hasLSD: maxLsdPercent > 0,
          };
        });

        const syntheticCowDetails =
          cows.length === 0
            ? legacyFarmerScans.map((scan, index) => {
                const maxLsdPercent = Number(scan.lsd_percent || 0);
                return {
                  cowName: `Scanned Cow ${index + 1}`,
                  gender: "-",
                  ageYears: 0,
                  ageMonths: 0,
                  maxLsdPercent,
                  hasLSD: maxLsdPercent > 0,
                };
              })
            : [];

        const allCowDetails = cowDetails.length > 0 ? cowDetails : syntheticCowDetails;
        const totalCows = allCowDetails.length;
        const lsdCows = allCowDetails.filter((cow) => cow.hasLSD).length;
        const lsdPercent = totalCows > 0
          ? Math.round((lsdCows / totalCows) * 100)
          : 0;

        return {
          _id: farmer._id,
          name: farmer.name,
          location: farmer.location,
          lat,
          lng,
          totalCows,
          lsdCows,
          lsdPercent,
          cowDetails: allCowDetails,
        };
      })
    );

    res.json(result.filter((farmer) => farmer.lat && farmer.lng));
  } catch (err) {
    console.error("outbreak-data error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/save-location", async (req, res) => {
  try {
    const { userId, lat, lng } = req.body;
    if (!userId || !lat || !lng) {
      return res.status(400).json({ message: "userId, lat and lng required" });
    }

    await User.findByIdAndUpdate(userId, { lat, lng });
    res.json({ message: "Location saved" });
  } catch (err) {
    console.error("save-location error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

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

router.put("/update/:id", upload.single("profileImage"), async (req, res) => {
  try {
    const updateData = {
      name: req.body.name,
      mobile: req.body.mobile,
      email: req.body.email,
      location: req.body.location,
      role: req.body.role,
    };
    if (req.file) updateData.profileImage = req.file.path;

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });
    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Update Failed" });
  }
});

module.exports = router;
