// seedFarmerLocations.js
// Run with: node seedFarmerLocations.js
// This adds fake lat/lng to all farmers so you can test the outbreak map

const mongoose = require("mongoose");
const User = require("./models/User"); // adjust path if needed

// ── Change this to your MongoDB connection string ──────────────────────────
const MONGO_URI = "mongodb://CPH:cdmore03@ac-8erut3b-shard-00-00.vfyjyh4.mongodb.net:27017,ac-8erut3b-shard-00-01.vfyjyh4.mongodb.net:27017,ac-8erut3b-shard-00-02.vfyjyh4.mongodb.net:27017/LSDGuard?ssl=true&replicaSet=atlas-f0bh8o-shard-0&authSource=admin&appName=LSDGuardCluster"

// ── Pick a center point (your own location for testing) ───────────────────
// These are example coords for Panvel, Maharashtra
const CENTER_LAT = 18.9894;
const CENTER_LNG = 73.1175;

// Spread farmers randomly within this radius (in degrees, ~0.05 ≈ 5km)
const SPREAD = 0.08;

function randomOffset(spread) {
  return (Math.random() - 0.5) * 2 * spread;
}

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("✅ Connected to MongoDB");

  const farmers = await User.find({ role: "Farmer" });
  console.log(`Found ${farmers.length} farmers`);

  for (const farmer of farmers) {
    const lat = CENTER_LAT + randomOffset(SPREAD);
    const lng = CENTER_LNG + randomOffset(SPREAD);

    await User.findByIdAndUpdate(farmer._id, { lat, lng });
    console.log(`📍 ${farmer.name} → lat: ${lat.toFixed(5)}, lng: ${lng.toFixed(5)}`);
  }

  console.log("\n✅ Done! All farmers now have coordinates.");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("❌ Error:", err);
  mongoose.disconnect();
});