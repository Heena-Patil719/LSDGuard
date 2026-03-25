const mongoose = require("mongoose");
const Scan = require("./models/Scan");

const MONGO_URI = "mongodb://CPH:cdmore03@ac-8erut3b-shard-00-00.vfyjyh4.mongodb.net:27017,ac-8erut3b-shard-00-01.vfyjyh4.mongodb.net:27017,ac-8erut3b-shard-00-02.vfyjyh4.mongodb.net:27017/LSDGuard?ssl=true&replicaSet=atlas-f0bh8o-shard-0&authSource=admin&appName=LSDGuardCluster"

async function count() {
  await mongoose.connect(MONGO_URI);

  // total scans
  const total = await Scan.countDocuments();

  // affected cows (lsd_percent > 0)
  const affected = await Scan.countDocuments({
    lsd_percent: { $gt: 0 }
  });

  // severe cases
  const severe = await Scan.countDocuments({
    severity: "Severe"
  });

  console.log("📊 LSD REPORT");
  console.log("Total cows scanned:", total);
  console.log("LSD affected cows:", affected);
  console.log("Severe cases:", severe);

  await mongoose.disconnect();
}

count();