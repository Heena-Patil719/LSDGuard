const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const Cow = require("../models/Cow");
const Scan = require("../models/Scan");
const uploadToCloudinary = require("../utils/uploadToCloudinary");

const uploadsDir = path.join(__dirname, "..", "uploads");

const isRemoteUrl = (value) =>
  typeof value === "string" &&
  (value.startsWith("http://") || value.startsWith("https://"));

const fileExists = (filename) =>
  Boolean(filename) && fs.existsSync(path.join(uploadsDir, filename));

const uploadLocalFile = async (filename, folder, resourceType = "auto") => {
  const buffer = fs.readFileSync(path.join(uploadsDir, filename));
  return uploadToCloudinary(buffer, folder, resourceType);
};

async function migrateCows() {
  const cows = await Cow.find({});
  let updated = 0;

  for (const cow of cows) {
    let dirty = false;

    if (cow.photo && !isRemoteUrl(cow.photo) && fileExists(cow.photo)) {
      const uploaded = await uploadLocalFile(cow.photo, "lsdguard/cows", "image");
      cow.photo = uploaded.secure_url;
      cow.photoUrl = uploaded.secure_url;
      cow.photoPublicId = uploaded.public_id;
      dirty = true;
    }

    if (cow.healthReport && !isRemoteUrl(cow.healthReport) && fileExists(cow.healthReport)) {
      const uploaded = await uploadLocalFile(cow.healthReport, "lsdguard/reports", "auto");
      cow.healthReport = uploaded.secure_url;
      cow.healthReportPublicId = uploaded.public_id;
      dirty = true;
    }

    if (Array.isArray(cow.doctorReports) && cow.doctorReports.length > 0) {
      const migratedReports = [];

      for (const report of cow.doctorReports) {
        if (isRemoteUrl(report)) {
          migratedReports.push(report);
          continue;
        }

        if (!fileExists(report)) {
          migratedReports.push(report);
          continue;
        }

        const uploaded = await uploadLocalFile(report, "lsdguard/reports", "auto");
        migratedReports.push(uploaded.secure_url);
        dirty = true;
      }

      cow.doctorReports = migratedReports;
    }

    if (dirty) {
      await cow.save();
      updated += 1;
      console.log(`Migrated cow: ${cow.cowName}`);
    }
  }

  console.log(`Cow migration complete. Updated ${updated} record(s).`);
}

async function migrateScans() {
  const scans = await Scan.find({});
  let updated = 0;

  for (const scan of scans) {
    let dirty = false;

    for (const field of ["side", "neck", "back", "legs", "under"]) {
      if (scan[field] && !isRemoteUrl(scan[field]) && fileExists(scan[field])) {
        const uploaded = await uploadLocalFile(scan[field], "lsdguard/scans", "image");
        scan[field] = uploaded.secure_url;
        dirty = true;
      }
    }

    if (scan.reportFile && !isRemoteUrl(scan.reportFile) && fileExists(scan.reportFile)) {
      const uploaded = await uploadLocalFile(scan.reportFile, "lsdguard/scan-reports", "auto");
      scan.reportFile = uploaded.secure_url;
      dirty = true;
    }

    if (dirty) {
      await scan.save();
      updated += 1;
      console.log(`Migrated scan: ${scan._id}`);
    }
  }

  console.log(`Scan migration complete. Updated ${updated} record(s).`);
}

async function main() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing");
  }

  await mongoose.connect(process.env.MONGO_URI, {
    dbName: process.env.MONGO_DB_NAME || undefined,
  });

  console.log("Connected to MongoDB");
  await migrateCows();
  await migrateScans();
  await mongoose.disconnect();
  console.log("Migration finished");
}

main().catch(async (error) => {
  console.error("Migration failed:", error);
  try {
    await mongoose.disconnect();
  } catch (_err) {
    // ignore disconnect errors during failure
  }
  process.exit(1);
});
