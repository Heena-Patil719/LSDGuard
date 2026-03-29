const express = require("express");
const router = express.Router();
const User = require("../models/User");
const multer = require("multer");
const Cow = require("../models/Cow");
const Scan = require("../models/Scan");
const axios = require("axios");
const cloudinary = require("../config/cloudinary");
const uploadToCloudinary = require("../utils/uploadToCloudinary");

const upload = multer({ storage: multer.memoryStorage() });

const geocodeCache = {};
async function resolveLocationDetails(locationString) {
  if (!locationString) return null;
  if (geocodeCache[locationString]) return geocodeCache[locationString];
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationString)}&format=json&limit=1&addressdetails=1`;
    const { data } = await axios.get(url, {
      headers: { "User-Agent": "LSD-Outbreak-App/1.0" },
      timeout: 5000,
    });
    if (data && data.length > 0) {
      const details = {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        state:
          data[0].address?.state ||
          data[0].address?.state_district ||
          data[0].address?.region ||
          "",
      };
      geocodeCache[locationString] = details;
      return details;
    }
  } catch (err) {
    console.error("Geocode error for:", locationString, err.message);
  }
  return null;
}

async function geocodeLocation(locationString) {
  const details = await resolveLocationDetails(locationString);
  if (!details) return null;
  return {
    lat: details.lat,
    lng: details.lng,
  };
}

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

router.get("/public-stats", async (_req, res) => {
  try {
    const [farmerCount, scanCount, usersWithLocation] = await Promise.all([
      User.countDocuments({ role: "Farmer" }),
      Scan.countDocuments({}),
      User.find({ location: { $exists: true, $ne: "" } }).select("location"),
    ]);

    const uniqueLocations = [...new Set(
      usersWithLocation
        .map((user) => String(user.location || "").trim())
        .filter(Boolean),
    )];

    const resolvedLocations = await Promise.all(
      uniqueLocations.map((location) => resolveLocationDetails(location)),
    );

    const states = new Set(
      resolvedLocations
        .map((details) => String(details?.state || "").trim().toLowerCase())
        .filter(Boolean),
    );

    res.json({
      farmers: farmerCount,
      scans: scanCount,
      states: states.size || (farmerCount > 0 ? 1 : 0),
      accuracy: 95,
    });
  } catch (err) {
    console.error("public-stats error:", err);
    res.status(500).json({ message: "Failed to fetch public stats" });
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
    const existingUser = await User.findById(req.params.id);
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const updateData = {
      name: req.body.name,
      mobile: req.body.mobile,
      email: req.body.email,
      location: req.body.location,
      role: req.body.role,
    };

    if (req.file) {
      const uploadedProfile = await uploadToCloudinary(
        req.file.buffer,
        "lsdguard/profiles",
        "image"
      );

      updateData.profileImage = uploadedProfile.secure_url;
      updateData.profileImagePublicId = uploadedProfile.public_id;

      if (existingUser.profileImagePublicId) {
        try {
          await cloudinary.uploader.destroy(existingUser.profileImagePublicId, {
            resource_type: "image",
          });
        } catch (cleanupError) {
          console.error("profile image cleanup failed:", cleanupError.message);
        }
      }
    }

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
