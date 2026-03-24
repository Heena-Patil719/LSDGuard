// seedScanData.js
// Run: node seedScanData.js

const mongoose = require("mongoose");
const Scan = require("./models/Scan");
const User = require("./models/User");
const Cow = require("./models/Cow");

const MONGO_URI =
  "mongodb://CPH:cdmore03@ac-8erut3b-shard-00-00.vfyjyh4.mongodb.net:27017,ac-8erut3b-shard-00-01.vfyjyh4.mongodb.net:27017,ac-8erut3b-shard-00-02.vfyjyh4.mongodb.net:27017/LSDGuard?ssl=true&replicaSet=atlas-f0bh8o-shard-0&authSource=admin&appName=LSDGuardCluster";

function randomBool(prob = 0.5) {
  return Math.random() < prob;
}

function randomPercent() {
  return Math.floor(Math.random() * 100);
}

function getSeverity(percent) {
  if (percent === 0) return "None";
  if (percent < 30) return "Mild";
  if (percent < 70) return "Moderate";
  return "Severe";
}

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  const farmers = await User.find({ role: "Farmer" });

  if (farmers.length === 0) {
    console.log("No farmers found");
    return;
  }

  for (const farmer of farmers) {
    const cows = await Cow.find({ owner: farmer._id });

    if (cows.length === 0) {
      console.log(`Farmer ${farmer.name} has no cows, skipping`);
      continue;
    }

    const shuffledCows = [...cows].sort(() => Math.random() - 0.5);
    const targetCount = Math.min(
      shuffledCows.length,
      Math.floor(Math.random() * 3) + 1
    );
    const targetCows = shuffledCows.slice(0, targetCount);

    for (const cow of targetCows) {
      const lsd = randomPercent();
      const severity = getSeverity(lsd);

      const scan = new Scan({
        cowId: cow._id,
        side: "img1.jpg",
        neck: "img2.jpg",
        back: "img3.jpg",
        legs: "img4.jpg",
        under: "img5.jpg",
        lsd_percent: lsd,
        avg_score: Number((lsd / 100).toFixed(2)),
        severity,
        daylight: randomBool(0.8),
        centered: randomBool(0.7),
        clear: randomBool(0.75),
        symptom_fever: randomBool(0.4),
        symptom_milkReduced: randomBool(0.5),
        symptom_eatingLess: randomBool(0.3),
        symptom_discharge: randomBool(0.2),
        symptom_vaccinated: randomBool(0.6),
        villageName: "Panvel",
        animalAge: `${Math.floor(Math.random() * 10) + 1} years`,
        per_image: [lsd, Math.max(lsd - 5, 0), Math.min(lsd + 3, 100)],
        per_image_severity: [severity, severity, severity],
        reportDate: new Date().toISOString(),
      });

      await scan.save();
      console.log(
        `Farmer ${farmer.name} -> ${cow.cowName} scanned (LSD: ${lsd}%, ${severity})`
      );
    }
  }

  console.log("\nDone! Fake scan data inserted.");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Error:", err);
  mongoose.disconnect();
});
