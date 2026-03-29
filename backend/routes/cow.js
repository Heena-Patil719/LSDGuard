const express = require("express");
const Cow = require("../models/Cow");
const User = require("../models/User");
const Scan = require("../models/Scan");
const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const uploadToCloudinary = require("../utils/uploadToCloudinary");
const axios = require("axios");

const router = express.Router();

const getDisplayFileName = (value) => {
  if (!value) return "";
  if (value.startsWith("http://") || value.startsWith("https://")) {
    try {
      const url = new URL(value);
      return decodeURIComponent(url.pathname.split("/").pop() || value);
    } catch (_err) {
      return value;
    }
  }
  return value;
};

const ensureDoctorReportMeta = (cow) => {
  if (!Array.isArray(cow.doctorReportMeta)) {
    cow.doctorReportMeta = [];
  }

  const existingUrls = new Set(
    cow.doctorReportMeta.map((item) => item?.url).filter(Boolean)
  );

  if (Array.isArray(cow.doctorReports)) {
    cow.doctorReports.filter(Boolean).forEach((url) => {
      if (!existingUrls.has(url)) {
        cow.doctorReportMeta.push({
          url,
          name:
            url === cow.healthReport && cow.healthReportName
              ? cow.healthReportName
              : getDisplayFileName(url),
          publicId:
            url === cow.healthReport && cow.healthReportPublicId
              ? cow.healthReportPublicId
              : "",
        });
      }
    });
  }

  return cow.doctorReportMeta;
};

/* ================= MULTER CONFIG ================= */
const upload = multer({ storage: multer.memoryStorage() });


/* ================= ADD COW ================= */
router.post(
  "/add",
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "healthReport", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      console.log("📁 FILES:", req.files);
      console.log("📦 BODY:", req.body);

      const {
        userId,
        cowName,
        gender,
        milkProduction,
        dateOfBirth,
        vaccinationsDone,
        vaccinationsPending,
        pendingVaccinationDate,
        pendingVaccinationDoctor,
        vaccinationSlots, // JSON string from frontend
      } = req.body;

      /* ================= VALIDATION ================= */
      if (
        !userId ||
        !cowName ||
        !gender ||
        !dateOfBirth ||
        vaccinationsDone === undefined ||
        vaccinationsPending === undefined
      ) {
        return res.status(400).json({ message: "Required fields missing" });
      }

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      /* ================= AGE CALCULATION ================= */
      const dob = new Date(dateOfBirth);
      if (Number.isNaN(dob.getTime())) {
        return res.status(400).json({ message: "Invalid date of birth" });
      }

      const today = new Date();
      let years = today.getFullYear() - dob.getFullYear();
      let months = today.getMonth() - dob.getMonth();
      if (months < 0) {
        years--;
        months += 12;
      }

      /* ================= FILE HANDLING ================= */
const photoUpload = req.files?.photo?.[0];
if (!photoUpload) {
  return res.status(400).json({ message: "Photo is required" });
}

      const uploadedPhoto = await uploadToCloudinary(
  photoUpload.buffer,
  "lsdguard/cows",
  "image"
);

      let uploadedReport = null;
      const healthReportUpload = req.files?.healthReport?.[0];
      if (healthReportUpload) {
        const reportResourceType = healthReportUpload.mimetype?.includes("pdf")
          ? "raw"
          : "image";
        uploadedReport = await uploadToCloudinary(
          healthReportUpload.buffer,
          "lsdguard/reports",
          reportResourceType,
        );
      }


      console.log("⏭️ AI check skipped — saving cow directly");

      /* ================= PARSE VACCINATION SLOTS ================= */
      let parsedSlots = [];
      if (vaccinationSlots) {
        try {
          parsedSlots = JSON.parse(vaccinationSlots)
            .filter((slot) => slot && (slot.date || slot.time || slot.doctor))
            .map((slot) => ({
              date: slot.date || "",
              time: slot.time || "",
              doctor: (slot.doctor || "").trim(),
              kind: slot.kind === "missed" ? "missed" : "upcoming",
              completed: Boolean(slot.completed),
            }));
        } catch (e) {
          console.warn("⚠️ Could not parse vaccinationSlots JSON:", e.message);
        }
      }

      /* ================= LEGACY SINGLE DATE ================= */
      const pendingCount = Math.max(0, Number(vaccinationsPending) || 0);
      const parsedPendingDate =
        pendingCount > 0 && pendingVaccinationDate
          ? new Date(pendingVaccinationDate)
          : null;

      if (parsedPendingDate && Number.isNaN(parsedPendingDate.getTime())) {
        return res.status(400).json({ message: "Invalid pending vaccination date" });
      }

      /* ================= CREATE COW ================= */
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
        vaccinationsPending: pendingCount,
        pendingVaccinationDate: parsedPendingDate,
        pendingVaccinationDoctor:
          pendingCount > 0 ? (pendingVaccinationDoctor || "").trim() : "",
        vaccinationSlots: parsedSlots,
        photo: uploadedPhoto.secure_url,
        photoUrl: uploadedPhoto.secure_url,
        photoPublicId: uploadedPhoto.public_id,
        healthReport: uploadedReport?.secure_url || null,
        healthReportName: healthReportUpload?.originalname || "",
        healthReportPublicId: uploadedReport?.public_id || "",
        doctorReports: uploadedReport?.secure_url ? [uploadedReport.secure_url] : [],
        doctorReportMeta: uploadedReport?.secure_url
          ? [
              {
                url: uploadedReport.secure_url,
                name: healthReportUpload?.originalname || getDisplayFileName(uploadedReport.secure_url),
                publicId: uploadedReport.public_id || "",
              },
            ]
          : [],
      });

      await newCow.save();
      console.log("✅ COW SAVED:", newCow.cowName);
      res.status(201).json(newCow);
    } catch (err) {
      console.error("❌ ADD COW ERROR:", err);
      res.status(500).json({ message: "Failed to add cow", error: err.message });
    }
  }
);

/* ================= GET USER COWS ================= */
router.get("/user/:userId", async (req, res) => {
  try {
    console.log("📥 Fetching cows for:", req.params.userId);
    const cows = await Cow.find({ owner: req.params.userId });
    // Backfill doctorReports with existing healthReport if missing
    const saveOps = [];
    cows.forEach((c) => {
      if (c.healthReport && (!Array.isArray(c.doctorReports) || c.doctorReports.length === 0)) {
        c.doctorReports = [c.healthReport];
        saveOps.push(c.save());
      }
      ensureDoctorReportMeta(c);
    });
    if (saveOps.length) await Promise.all(saveOps);
    res.status(200).json(cows);
  } catch (err) {
    console.error("❌ FETCH ERROR:", err);
    res.status(500).json({ message: "Failed to fetch cows" });
  }
});

router.get("/report/view", async (req, res) => {
  try {
    const reportUrl = String(req.query.url || "").trim();
    const reportName = String(req.query.name || "report.pdf").trim();
    const shouldDownload = String(req.query.download || "").trim() === "1";

    if (!reportUrl || !/^https?:\/\//i.test(reportUrl)) {
      return res.status(400).send("Invalid report URL");
    }

    const response = await axios.get(reportUrl, {
      responseType: "arraybuffer",
      timeout: 15000,
    });

    const responseContentType = String(response.headers["content-type"] || "").toLowerCase();
    const looksLikePdf =
      responseContentType.includes("application/pdf") ||
      reportUrl.toLowerCase().includes(".pdf") ||
      reportName.toLowerCase().includes(".pdf") ||
      reportUrl.includes("/raw/upload/");

    const contentType = looksLikePdf
      ? "application/pdf"
      : responseContentType || "application/octet-stream";

    res.setHeader("Content-Type", contentType);
    res.setHeader(
      "Content-Disposition",
      `${shouldDownload ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(reportName)}`
    );
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.send(Buffer.from(response.data));
  } catch (err) {
    console.error("REPORT VIEW ERROR:", err.message);
    res.status(500).send("Could not open report");
  }
});

/* ================= GET SINGLE COW ================= */
router.get("/:id", async (req, res) => {
  try {
    const cow = await Cow.findById(req.params.id);
    if (!cow) return res.status(404).json({ message: "Cow not found" });
    if (cow.healthReport && (!Array.isArray(cow.doctorReports) || cow.doctorReports.length === 0)) {
      cow.doctorReports = [cow.healthReport];
    }
    ensureDoctorReportMeta(cow);
    await cow.save();
    res.json(cow);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= UPLOAD/ADD DOCTOR REPORT ================= */
router.post(
  "/:id/report",
  upload.fields([
    { name: "report", maxCount: 1 },
    { name: "healthReport", maxCount: 1 },
    { name: "file", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const cow = await Cow.findById(req.params.id);
      if (!cow) return res.status(404).json({ message: "Cow not found" });

      const fileField =
        req.files?.report?.[0] ||
        req.files?.healthReport?.[0] ||
        req.files?.file?.[0];

      if (!fileField) {
        return res.status(400).json({ message: "No report file provided" });
      }

      const reportResourceType = fileField.mimetype?.includes("pdf")
        ? "raw"
        : "image";
      const uploadedReport = await uploadToCloudinary(
        fileField.buffer,
        "lsdguard/reports",
        reportResourceType,
      );

      const fileUrl = uploadedReport.secure_url;
      const publicId = uploadedReport.public_id;
      const previousPrimary = cow.healthReport;
      const previousPrimaryName = cow.healthReportName;
      const previousPrimaryPublicId = cow.healthReportPublicId;

      cow.healthReport = fileUrl; // keep last uploaded as primary
      cow.healthReportName = fileField.originalname || getDisplayFileName(fileUrl);
      cow.healthReportPublicId = publicId;
      if (!Array.isArray(cow.doctorReports)) cow.doctorReports = [];
      if (!Array.isArray(cow.doctorReportMeta)) cow.doctorReportMeta = [];
      if (previousPrimary && !cow.doctorReports.includes(previousPrimary)) {
        cow.doctorReports.push(previousPrimary);
      }
      if (
        previousPrimary &&
        !cow.doctorReportMeta.some((report) => report.url === previousPrimary)
      ) {
        cow.doctorReportMeta.push({
          url: previousPrimary,
          name: previousPrimaryName || getDisplayFileName(previousPrimary),
          publicId: previousPrimaryPublicId || "",
        });
      }
      if (!cow.doctorReports.includes(fileUrl)) {
        cow.doctorReports.push(fileUrl);
      }
      const nextMeta = {
        url: fileUrl,
        name: fileField.originalname || getDisplayFileName(fileUrl),
        publicId,
      };
      cow.doctorReportMeta = cow.doctorReportMeta.filter((report) => report.url !== fileUrl);
      cow.doctorReportMeta.push(nextMeta);
      await cow.save();

      res.status(200).json({
        message: "Report uploaded",
        healthReport: cow.healthReport,
        healthReportName: cow.healthReportName,
        doctorReports: cow.doctorReports,
        doctorReportMeta: cow.doctorReportMeta,
      });
    } catch (err) {
      console.error("UPLOAD REPORT ERROR:", err);
      res
        .status(500)
        .json({ message: "Failed to upload report", error: err.message });
    }
  },
);

async function deleteReport(req, res) {
  try {
    const cow = await Cow.findById(req.params.id);
    if (!cow) return res.status(404).json({ message: "Cow not found" });

    const filename = String(
      req.query.filename || req.body?.filename || cow.healthReport || "",
    ).trim();
    if (!filename) {
      return res.status(400).json({ message: "No report available to delete" });
    }

    const currentReports = Array.isArray(cow.doctorReports)
      ? cow.doctorReports.filter(Boolean)
      : [];
    const currentReportMeta = Array.isArray(cow.doctorReportMeta)
      ? cow.doctorReportMeta.filter(Boolean)
      : [];

    cow.doctorReports = currentReports.filter((report) => report !== filename);
    cow.doctorReportMeta = currentReportMeta.filter((report) => report.url !== filename);

    if (cow.healthReport === filename) {
      cow.healthReport = cow.doctorReports[0] || null;
      const nextPrimary = cow.doctorReportMeta.find(
        (report) => report.url === cow.healthReport
      );
      cow.healthReportName = nextPrimary?.name || "";
      cow.healthReportPublicId = nextPrimary?.publicId || "";
    }

    await cow.save();

    res.status(200).json({
      message: "Report deleted",
      healthReport: cow.healthReport,
      healthReportName: cow.healthReportName,
      doctorReports: cow.doctorReports,
      doctorReportMeta: cow.doctorReportMeta,
    });
  } catch (err) {
    console.error("DELETE REPORT ERROR:", err);
    res.status(500).json({ message: "Failed to delete report", error: err.message });
  }
}

/* ================= DELETE CURRENT/SELECTED REPORT ================= */
router.delete("/:id/report", deleteReport);
router.post("/:id/report/delete", deleteReport);


/* ================= SCHEDULE VACCINATION ================= */
// Now accepts full vaccinationSlots array as well as legacy fields
router.put("/:id/vaccination/schedule", async (req, res) => {
  try {
    const {
      pendingVaccinationDate,
      pendingVaccinationDoctor,
      vaccinationsPending,
      vaccinationSlots, // NEW — array of { date, time, doctor }
    } = req.body;

    const cow = await Cow.findById(req.params.id);
    if (!cow) return res.status(404).json({ message: "Cow not found" });

    const nextPendingCount =
      vaccinationsPending !== undefined
        ? Math.max(0, Number(vaccinationsPending) || 0)
        : cow.vaccinationsPending;

    cow.vaccinationsPending = nextPendingCount;
    cow.pendingVaccinationDoctor =
      nextPendingCount > 0 ? (pendingVaccinationDoctor || "").trim() : "";
    cow.pendingVaccinationDate =
      nextPendingCount > 0 && pendingVaccinationDate
        ? new Date(pendingVaccinationDate)
        : null;

    // Save slots array if provided
    if (Array.isArray(vaccinationSlots)) {
      cow.vaccinationSlots = vaccinationSlots;
    }

    await cow.save();
    res.status(200).json(cow);
  } catch (err) {
    console.error("❌ SCHEDULE ERROR:", err);
    res.status(500).json({ message: "Failed to update vaccination" });
  }
});

/* ================= COMPLETE ONE VACCINATION SLOT ================= */
// Marks the earliest incomplete slot as done and decrements pending count
router.put("/:id/vaccination/complete", async (req, res) => {
  try {
    const cow = await Cow.findById(req.params.id);
    if (!cow) return res.status(404).json({ message: "Cow not found" });

    if (Number(cow.vaccinationsPending || 0) <= 0) {
      return res.status(400).json({ message: "No pending vaccinations" });
    }

    // Mark the first incomplete slot as completed
    const slotIndex = cow.vaccinationSlots.findIndex((s) => !s.completed);
    if (slotIndex !== -1) {
      cow.vaccinationSlots[slotIndex].completed = true;
    }

    cow.vaccinationsDone = Math.max(0, Number(cow.vaccinationsDone || 0)) + 1;
    cow.vaccinationsPending = Math.max(0, Number(cow.vaccinationsPending || 0) - 1);

    // Advance legacy fields to the next pending slot (if any)
    const nextSlot = cow.vaccinationSlots.find((s) => !s.completed);
    if (nextSlot) {
      const combinedDate =
        nextSlot.date && nextSlot.time
          ? new Date(`${nextSlot.date}T${nextSlot.time}`)
          : null;
      cow.pendingVaccinationDate = combinedDate;
      cow.pendingVaccinationDoctor = nextSlot.doctor || "";
    } else {
      cow.pendingVaccinationDate = null;
      cow.pendingVaccinationDoctor = "";
    }

    await cow.save();
    res.status(200).json(cow);
  } catch (err) {
    console.error("❌ COMPLETE ERROR:", err);
    res.status(500).json({ message: "Failed to complete vaccination" });
  }
});

/* ================= DELETE COW ================= */
router.delete("/:id", async (req, res) => {
  try {
    const cowId = req.params.id;
    const cow = await Cow.findById(cowId);
    if (!cow) return res.status(404).json({ message: "Cow not found" });

    if (cow.photoPublicId) {
      try {
        await cloudinary.uploader.destroy(cow.photoPublicId, {
          resource_type: "image",
        });
      } catch (cloudErr) {
        console.warn("PHOTO DELETE WARNING:", cloudErr.message);
      }
    }

    if (cow.healthReportPublicId) {
      try {
        await cloudinary.uploader.destroy(cow.healthReportPublicId, {
          resource_type: "raw",
        });
      } catch (rawErr) {
        try {
          await cloudinary.uploader.destroy(cow.healthReportPublicId, {
            resource_type: "image",
          });
        } catch (cloudErr) {
          console.warn("REPORT DELETE WARNING:", cloudErr.message);
        }
      }
    }

    await Cow.findByIdAndDelete(cowId);
    await Scan.deleteMany({ cowId });

    res.status(200).json({ message: "Cow deleted successfully" });
  } catch (err) {
    console.error("❌ DELETE ERROR:", err);
    res.status(500).json({ message: "Delete failed" });
  }
});

module.exports = router;
