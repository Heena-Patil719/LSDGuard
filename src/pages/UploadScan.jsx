import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";

const ML_API_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_ML_API_URL) ||
  "http://localhost:8000";

const APP_API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
  "http://localhost:5000";

const imageSlots = [
  { key: "side", labelKey: "uploadScan.sideView" },
  { key: "neck", labelKey: "uploadScan.neck" },
  { key: "back", labelKey: "uploadScan.back" },
  { key: "legs", labelKey: "uploadScan.legs" },
  { key: "under", labelKey: "uploadScan.under" },
];

const imageSlotLabels = {
  side: "Side image",
  neck: "Neck image",
  back: "Back image",
  legs: "Legs image",
  under: "Under image",
};

// Static, field-tested first-aid remedies (no drugs) keyed by severity
const buildRemedies = (severity, symptoms = {}) => {
  const level = (severity || "None").toString().toLowerCase();
  const flags = symptoms || {};
  const commonTopical = {
    title: "Neem + Turmeric Paste",
    steps:
      "Grind fresh neem leaves, mix with turmeric powder and a little coconut/sesame oil. Clean lesions gently, then dab a thin layer once daily.",
    purpose: "Antimicrobial + anti-inflammatory support for skin nodules.",
    evidence: "Ethnoveterinary wound care using neem/turmeric for cattle skin lesions.",
  };

  const garlicOil = {
    title: "Garlic-Neem Oil Dab",
    steps:
      "Warm coconut/sesame oil with crushed garlic and a few neem leaves; cool, strain, and dab on affected skin to repel flies and infection.",
    purpose: "Protects lesions and discourages secondary infection.",
    evidence: "Traditional livestock practice for wound protection.",
  };

  const kadha = {
    title: "Herbal Support Drink",
    steps:
      "Crush tulsi + neem leaves with garlic and black pepper; mix with a little jaggery and clean water. Offer a small cup with feed once daily.",
    purpose: "Immune support while awaiting veterinary care.",
    evidence: "Oral herbal mixtures noted in LSD field guidance.",
  };

  if (level === "severe") return [commonTopical, garlicOil, kadha];
  if (level === "moderate") return [commonTopical, kadha];
  if (level === "mild") return [commonTopical];
  const anySkinFlag =
    flags.discharge || flags.fever || flags.eatingLess || flags.milkReduced;
  return anySkinFlag ? [commonTopical] : [];
};

const formatMlError = (errorData, uploadedFiles) => {
  const detail = errorData?.detail;
  const fallbackMessage =
    (typeof detail === "string" && detail) ||
    errorData?.message ||
    "ML prediction failed";

  if (!detail || typeof detail !== "object" || !Array.isArray(detail.invalid_images)) {
    return fallbackMessage;
  }

  const invalidDetails = detail.invalid_images
    .map((item) => {
      const file = uploadedFiles[item.index];
      const slot = imageSlots[item.index]?.key;
      const label = imageSlotLabels[slot] || `Image ${item.index + 1}`;
      const fileName = file?.name ? ` (${file.name})` : "";
      const reasons = Array.isArray(item.failure_reasons) && item.failure_reasons.length
        ? item.failure_reasons.join(", ")
        : "validation failed";
      return `${label}${fileName}: ${reasons}`;
    })
    .join(" | ");

  return invalidDetails
    ? `${detail.message} ${invalidDetails}`
    : detail.message || fallbackMessage;
};

export default function UploadScan() {
  const navigate = useNavigate();
  const { cowId } = useParams();
  const { t } = useLanguage();
  const alertShown = useRef(false);
  const pageTopRef = useRef(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!alertShown.current) {
      setShowGuide(true);
      alertShown.current = true;
    }

    // Prefill village from stored farmer location (set at sign-in)
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const storedVillage = storedUser.location || storedUser.village;

    if (storedVillage) {
      setVillageName(storedVillage);
    } else if (storedUser._id) {
      (async () => {
        try {
          const res = await fetch(`${APP_API_BASE}/api/user/${storedUser._id}`);
          const data = await res.json();
          if (res.ok) {
            const dbVillage = data.location || data.village || "";
            setVillageName(dbVillage);
            localStorage.setItem("user", JSON.stringify(data));
          }
        } catch (err) {
          console.warn("Unable to fetch user location", err);
        }
      })();
    }
  }, []);

  useEffect(() => {
    if (showGuide && pageTopRef.current) {
      pageTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [showGuide]);

  const calculateAgeFromDOB = (dobString) => {
    if (!dobString) return null;
    const dob = new Date(dobString);
    if (Number.isNaN(dob.getTime())) return null;

    const today = new Date();
    let years = today.getFullYear() - dob.getFullYear();
    let months = today.getMonth() - dob.getMonth();
    if (today.getDate() < dob.getDate()) {
      months -= 1;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const category = years < 5 ? "young_cow" : years < 12 ? "adult_cow" : "aged_cow";
    const label =
      category === "young_cow"
        ? t("uploadScan.age.youngCow", "Young Cow (0-5 years)")
        : category === "adult_cow"
        ? t("uploadScan.age.adultCow", "Adult Cow (5-12 years)")
        : t("uploadScan.age.agedCow", "Aged Cow (12-20 years)");

    return { years, months, category, label };
  };

  useEffect(() => {
    if (!cowId) return;
    let active = true;

    (async () => {
      try {
        const response = await fetch(`${APP_API_BASE}/api/cow/${cowId}`);
        if (!response.ok) return;
        const cowData = await response.json();
        const ageInfo = calculateAgeFromDOB(cowData.dateOfBirth);
        if (ageInfo && active) {
          setAnimalAge(ageInfo.category);
          setCalculatedAgeInfo(ageInfo);
        }
      } catch (err) {
        console.warn("Unable to fetch cow DOB for age calculation", err);
      }
    })();

    return () => {
      active = false;
    };
  }, [cowId, t]);

  const [images, setImages] = useState({
    side: null,
    neck: null,
    back: null,
    legs: null,
    under: null,
  });

  const [previewImage, setPreviewImage] = useState(null);

  const [checklist, setChecklist] = useState({
    daylight: false,
    centered: false,
    clear: false,
  });

  const [earlySymptoms, setEarlySymptoms] = useState({
    fever: false,
    milkReduced: false,
    eatingLess: false,
    discharge: false,
    vaccinated: false,
  });
  const [symptomsTouched, setSymptomsTouched] = useState(false);

  const [villageName, setVillageName] = useState(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    return storedUser.location || storedUser.village || "";
  });
  const [animalAge, setAnimalAge] = useState("");
  const [calculatedAgeInfo, setCalculatedAgeInfo] = useState(null);

  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState(null);

  const uploadedCount = Object.values(images).filter(Boolean).length;
  const checklistCompleted = Object.values(checklist).every(Boolean);
  const hasSideImage = Boolean(images.side);
  const symptomsAnswered = symptomsTouched;

  const handleUpload = (e, part) => {
    const file = e.target.files[0];
    if (!file) return;
    setImages((prev) => ({ ...prev, [part]: file }));
  };

  const handleDrop = (e, part) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    setImages((prev) => ({ ...prev, [part]: file }));
  };

  const removeImage = (part) => {
    setImages((prev) => ({ ...prev, [part]: null }));
  };

  const handleChecklistSelectAll = () => {
    setChecklist({ daylight: true, centered: true, clear: true });
  };

  const handleScan = async () => {
    if (uploadedCount < 3 || !checklistCompleted || !hasSideImage) return;
    if (!symptomsAnswered) {
      setScanError("Please review early symptoms before scanning.");
      return;
    }

    setScanning(true);
    setScanError(null);

    // Collect all uploaded files in slot order (side first)
    const uploadedFiles = imageSlots
      .map((slot) => images[slot.key])
      .filter(Boolean);

    // Preview URL from side view (or first available)
    const previewUrl = images.side
      ? URL.createObjectURL(images.side)
      : URL.createObjectURL(uploadedFiles[0]);

    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (!villageName && (storedUser.location || storedUser.village)) {
      setVillageName(storedUser.location || storedUser.village);
    }

    try {
      // ── Step 1: Call real ML /predict endpoint ────────────────────────────
      const mlForm = new FormData();

      // predict.py expects the field name "images" (List[UploadFile])
      uploadedFiles.forEach((file) => {
        mlForm.append("images", file);
      });

      // ✅ Send symptoms as a JSON string form field so the backend can
      //    incorporate them directly into the LSD probability score.
      mlForm.append("symptoms", JSON.stringify({
        fever: earlySymptoms.fever,
        milkReduced: earlySymptoms.milkReduced,
        eatingLess: earlySymptoms.eatingLess,
        discharge: earlySymptoms.discharge,
        vaccinated: earlySymptoms.vaccinated,
      }));

      const mlRes = await fetch(`${ML_API_URL}/predict`, {
        method: "POST",
        body: mlForm,
      });

      if (!mlRes.ok) {
        const errorData = await mlRes.json().catch(() => ({}));
        throw new Error(formatMlError(errorData, uploadedFiles));
      }

      const mlData = await mlRes.json();
      // mlData shape from predict.py:
      // { lsd_percent, avg_score, per_image, per_image_raw, symptom_boost,
      //   per_image_severity, severity, visibility_scores, validation_scores, ... }

      const remedies = buildRemedies(mlData.severity, earlySymptoms);

      // ── Step 2: Try saving to backend (non-blocking) ──────────────────────
      let savedData = {};
      try {
        const saveForm = new FormData();
        saveForm.append("cowId", cowId);
        saveForm.append("lsd_percent", mlData.lsd_percent);
        saveForm.append("avg_score", mlData.avg_score);
        saveForm.append("severity", mlData.severity);
        saveForm.append("daylight", checklist.daylight);
        saveForm.append("centered", checklist.centered);
        saveForm.append("clear", checklist.clear);
        saveForm.append("symptom_fever", earlySymptoms.fever);
        saveForm.append("symptom_milkReduced", earlySymptoms.milkReduced);
        saveForm.append("symptom_eatingLess", earlySymptoms.eatingLess);
        saveForm.append("symptom_discharge", earlySymptoms.discharge);
        saveForm.append("symptom_vaccinated", earlySymptoms.vaccinated);
        saveForm.append("villageName", villageName);
        saveForm.append("animalAge", animalAge);
        // ML detail blobs as JSON strings so backend can parse
        saveForm.append("per_image", JSON.stringify(mlData.per_image || []));
        saveForm.append(
          "per_image_severity",
          JSON.stringify(mlData.per_image_severity || [])
        );
        saveForm.append(
          "visibility_scores",
          JSON.stringify(mlData.visibility_scores || [])
        );
        saveForm.append(
          "reportDate",
          savedData.reportDate ||
            new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
        );
        saveForm.append("remedies", JSON.stringify(remedies));
        saveForm.append("remedySource", "static");
        saveForm.append("remedyModel", "");

        imageSlots.forEach(({ key }) => {
          if (images[key]) saveForm.append(key, images[key]);
        });

        const saveRes = await fetch(`${APP_API_BASE}/api/scan/upload`, {
          method: "POST",
          body: saveForm,
        });

        if (saveRes.ok) {
          savedData = await saveRes.json();
        }
      } catch (_saveErr) {
        // Backend unavailable — still proceed with ML result
        console.warn("Backend save failed, proceeding with ML result only.");
      }

      // ── Step 3: Navigate to result ────────────────────────────────────────
      const resultState = {
        cowId,
        ...savedData,
        // ML fields always win over any backend data
        lsd_percent: mlData.lsd_percent,
        avg_score: mlData.avg_score,
        severity: mlData.severity,
        per_image: mlData.per_image,
        per_image_raw: mlData.per_image_raw,       // raw pre-symptom scores
        symptom_boost: mlData.symptom_boost,        // how much symptoms added
        per_image_severity: mlData.per_image_severity,
        visibility_scores: mlData.visibility_scores,
        reportDate:
          savedData.reportDate ||
          new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        village:
          savedData.village ||
          storedUser.village ||
          storedUser.location ||
          "Unknown",
        villageName: villageName || savedData.villageName,
        animalAge: animalAge || savedData.animalAge,
        earlySymptoms: {
          fever: earlySymptoms.fever,
          milkReduced: earlySymptoms.milkReduced,
          eatingLess: earlySymptoms.eatingLess,
          discharge: earlySymptoms.discharge,
          vaccinated: earlySymptoms.vaccinated,
        },
        remedies,
        remedySource: "static",
        remedyModel: "",
        preview: previewUrl,
        ownerName: storedUser.name || "",
      };

      navigate(`/scan-result/${cowId}`, { state: resultState });
    } catch (err) {
      console.error(err);
      setScanError(err.message || "Something went wrong. Please try again.");
      setScanning(false);
    }
  };

  return (
    <div style={styles.container} ref={pageTopRef}>
      <div style={styles.hero}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>
          ←
        </button>

        <div>
          <div style={styles.eyebrow}>{t("uploadScan.eyebrow")}</div>
          <h2 style={styles.heroTitle}>{t("uploadScan.title")}</h2>
          <p style={styles.heroText}>{t("uploadScan.heroText")}</p>
        </div>
      </div>

      <div style={styles.list}>
        <UploadTile
          title={t("uploadScan.sideView")}
          image={images.side}
          onChange={(e) => handleUpload(e, "side")}
          onDrop={(e) => handleDrop(e, "side")}
          onRemove={() => removeImage("side")}
          onPreview={(img) => setPreviewImage(img)}
        />

        <UploadTile
          title={t("uploadScan.neck")}
          image={images.neck}
          onChange={(e) => handleUpload(e, "neck")}
          onDrop={(e) => handleDrop(e, "neck")}
          onRemove={() => removeImage("neck")}
          onPreview={(img) => setPreviewImage(img)}
        />

        <UploadTile
          title={t("uploadScan.back")}
          image={images.back}
          onChange={(e) => handleUpload(e, "back")}
          onDrop={(e) => handleDrop(e, "back")}
          onRemove={() => removeImage("back")}
          onPreview={(img) => setPreviewImage(img)}
        />

        <UploadTile
          title={t("uploadScan.legs")}
          image={images.legs}
          onChange={(e) => handleUpload(e, "legs")}
          onDrop={(e) => handleDrop(e, "legs")}
          onRemove={() => removeImage("legs")}
          onPreview={(img) => setPreviewImage(img)}
        />

        <UploadTile
          title={t("uploadScan.under")}
          optional
          image={images.under}
          onChange={(e) => handleUpload(e, "under")}
          onDrop={(e) => handleDrop(e, "under")}
          onRemove={() => removeImage("under")}
          onPreview={(img) => setPreviewImage(img)}
        />
      </div>

      <div style={styles.card}>
        <div style={styles.cardTitle}>{t("uploadScan.checklist")}</div>
        <button
          type="button"
          style={styles.selectAllBtn}
          onClick={handleChecklistSelectAll}
        >
          Select all
        </button>

        <label style={styles.checkRow}>
          <span style={styles.checkText}>{t("uploadScan.daylight")}</span>
          <input
            type="checkbox"
            checked={checklist.daylight}
            onChange={(e) =>
              setChecklist({ ...checklist, daylight: e.target.checked })
            }
             style={{ transform: "scale(2)", cursor: "pointer" }}
          />
        </label>

        <label style={styles.checkRow}>
          <span style={styles.checkText}>{t("uploadScan.centered")}</span>
          <input
            type="checkbox"
            checked={checklist.centered}
            onChange={(e) =>
              setChecklist({ ...checklist, centered: e.target.checked })
            }
             style={{ transform: "scale(2)", cursor: "pointer" }}
          />
        </label>

        <label style={styles.checkRow}>
          <span style={styles.checkText}>{t("uploadScan.clear")}</span>
          <input
            type="checkbox"
            checked={checklist.clear}
            onChange={(e) =>
              setChecklist({ ...checklist, clear: e.target.checked })
            }
             style={{ transform: "scale(2)", cursor: "pointer" }}
          />
        </label>
      </div>

      <div style={styles.card}>
        <div style={styles.cardTitle}>
          {t("uploadScan.earlySymptoms", "Early Symptoms")}
        </div>

        <SymptomRow
          label={t("uploadScan.fever", "Fever?")}
          checked={earlySymptoms.fever}
          onChange={(val) => {
            setSymptomsTouched(true);
            setEarlySymptoms((prev) => ({ ...prev, fever: val }));
          }}
        />
        <SymptomRow
          label={t("uploadScan.milkReduced", "Milk reduced?")}
          checked={earlySymptoms.milkReduced}
          onChange={(val) => {
            setSymptomsTouched(true);
            setEarlySymptoms((prev) => ({ ...prev, milkReduced: val }));
          }}
        />
        <SymptomRow
          label={t("uploadScan.eatingLess", "Eating less?")}
          checked={earlySymptoms.eatingLess}
          onChange={(val) => {
            setSymptomsTouched(true);
            setEarlySymptoms((prev) => ({ ...prev, eatingLess: val }));
          }}
        />
        <SymptomRow
          label={t("uploadScan.discharge", "Eye / nose discharge?")}
          checked={earlySymptoms.discharge}
          onChange={(val) => {
            setSymptomsTouched(true);
            setEarlySymptoms((prev) => ({ ...prev, discharge: val }));
          }}
        />
        <SymptomRow
          label={t("uploadScan.vaccinated", "Vaccinated?")}
          checked={earlySymptoms.vaccinated}
          onChange={(val) => {
            setSymptomsTouched(true);
            setEarlySymptoms((prev) => ({ ...prev, vaccinated: val }));
          }}
        />

        <div style={styles.fieldGroup}>
          <label style={styles.fieldLabel}>
            {t("uploadScan.villageName", "Village Name")}
          </label>
          <div style={styles.inputWrapper}>
            <input
              type="text"
              value={villageName}
              readOnly
              placeholder={t("uploadScan.villagePlaceholder", "Auto-filled from profile")}
              style={styles.textInput}
            />
          </div>
        </div>

        <div style={styles.fieldGroup}>
          <label style={styles.fieldLabel}>
            {t("uploadScan.animalAge", "Animal Age")}
          </label>
          <div style={styles.selectWrapper}>
            <select
              value={animalAge}
              onChange={(e) => setAnimalAge(e.target.value)}
              style={styles.select}
            >
              <option value="">
                {t("uploadScan.selectAge", "Select age")}
              </option>
              <option value="young_cow">
                {t("uploadScan.age.youngCow", "Young Cow (0-5 years)")}
              </option>
              <option value="adult_cow">
                {t("uploadScan.age.adultCow", "Adult Cow (5-12 years)")}
              </option>
              <option value="aged_cow">
                {t("uploadScan.age.agedCow", "Aged Cow (12-20 years)")}
              </option>
            </select>
          </div>
          {calculatedAgeInfo && (
            <div style={styles.ageHint}>
              {`Age auto-calculated from birthdate: ${calculatedAgeInfo.years}y ${calculatedAgeInfo.months}m (${calculatedAgeInfo.label})`}
            </div>
          )}
        </div>
      </div>

      <div style={styles.counterCard}>
        {t(
          "uploadScan.uploadedCounter",
          "Uploaded {{count}} / 3 images required",
          { count: uploadedCount }
        )}
      </div>

      {scanError && <div style={styles.errorCard}>{scanError}</div>}

      <button
          style={{
            ...styles.uploadBtn,
            background:
              uploadedCount >= 3 &&
              checklistCompleted &&
              hasSideImage &&
              symptomsAnswered
                ? "linear-gradient(135deg, #219653 0%, #34b566 100%)"
                : "#d1d5db",
            cursor:
              uploadedCount >= 3 &&
              checklistCompleted &&
              hasSideImage &&
              !scanning &&
              symptomsAnswered
                ? "pointer"
                : "not-allowed",
          }}
          disabled={
            scanning ||
            uploadedCount < 3 ||
            !checklistCompleted ||
            !hasSideImage ||
            !symptomsAnswered
          }
          onClick={handleScan}
        >
        {scanning ? (
          <span style={styles.scanningInner}>
            <span style={styles.spinner} />
            {t("uploadScan.scanning", "Scanning…")}
          </span>
        ) : uploadedCount < 3 ? (
          t("uploadScan.uploadMore", "Upload {{count}} more image(s)", {
            count: 3 - uploadedCount,
          })
        ) : !checklistCompleted ? (
          t("uploadScan.completeChecklist")
        ) : !hasSideImage ? (
          t("uploadScan.sideRequired", "Side view image is required")
        ) : (
          t("uploadScan.uploadAndScan")
        )}
      </button>

      {previewImage && (
        <div style={styles.modal} onClick={() => setPreviewImage(null)}>
          <img src={previewImage} style={styles.modalImage} alt="preview" />
          <button
            style={styles.modalClose}
            onClick={() => setPreviewImage(null)}
          >
            ×
          </button>
        </div>
      )}

      {showGuide && (
        <div style={styles.guideOverlay} onClick={() => setShowGuide(false)}>
          <div
            style={styles.guideModal}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.guideTitle}>
              {t("uploadScan.uploadGuide")}
            </div>
            <p style={styles.guideText}>{t("uploadScan.guideText1")}</p>
            <p style={styles.guideText}>{t("uploadScan.guideText2")}</p>
            <button
              style={styles.guideBtn}
              onClick={() => setShowGuide(false)}
            >
              {t("common.ok")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function UploadTile({ title, optional, image, onChange, onDrop, onRemove, onPreview }) {
  const { t } = useLanguage();
  return (
    <div style={styles.tileCard}>
      <div style={styles.tileHeader}>
        <span>{title}</span>
        {optional && (
          <span style={styles.optional}>{t("common.optional")}</span>
        )}
      </div>

      <label
        style={styles.uploadBox}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
      >
        <input
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={onChange}
        />

        {image ? (
          <div style={styles.previewContainer}>
            <img
              src={URL.createObjectURL(image)}
              alt="preview"
              style={styles.preview}
              onClick={(e) => {
                e.preventDefault();
                if (onPreview) onPreview(URL.createObjectURL(image));
              }}
            />
            <button
              type="button"
              style={styles.removeBtn}
              onClick={(e) => {
                e.preventDefault();
                onRemove();
              }}
            >
              ×
            </button>
          </div>
        ) : (
          <div style={styles.uploadContent}>
            <span style={styles.plus}>+</span>
            <span style={styles.uploadText}>
              {t("uploadScan.uploadOrDrag")}
            </span>
          </div>
        )}
      </label>
    </div>
  );
}

function SymptomRow({ label, checked, onChange }) {
  return (
    <label style={styles.symptomRow}>
      <span style={styles.symptomLabel}>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={styles.switch}
      />
    </label>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "var(--background)",
    padding: "16px",
    color: "var(--text)",
    fontFamily: "Georgia, 'Times New Roman', serif",
    position: "relative",
  },

  hero: {
    padding: "18px",
    borderRadius: "28px",
    background: "linear-gradient(135deg, #218a4d 0%, #39b86b 100%)",
    color: "white",
    boxShadow: "0 18px 34px rgba(33, 138, 77, 0.2)",
    marginBottom: "16px",
  },

  backBtn: {
    width: "40px",
    height: "40px",
    borderRadius: "14px",
    border: "1px solid rgba(255,255,255,0.2)",
    background: "rgba(255,255,255,0.14)",
    color: "white",
    fontSize: "24px",
    cursor: "pointer",
    marginBottom: "18px",
    padding: 0,
  },

  eyebrow: {
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontWeight: "700",
    opacity: 0.85,
  },

  heroTitle: {
    margin: "10px 0 6px",
    fontSize: "28px",
  },

  heroText: {
    margin: 0,
    fontSize: "14px",
    lineHeight: 1.6,
    color: "rgba(255,255,255,0.88)",
  },

  list: {
    display: "grid",
    gap: "12px",
    marginBottom: "14px",
  },

  tileCard: {
    background: "var(--card)",
    padding: "16px",
    borderRadius: "24px",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
    border: "1px solid var(--app-border)",
  },

  card: {
    background: "var(--card)",
    padding: "18px",
    borderRadius: "24px",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
    border: "1px solid var(--app-border)",
    marginBottom: "14px",
  },

  cardTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "var(--text)",
    marginBottom: "12px",
  },

  tileHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "10px",
    fontWeight: "700",
    color: "var(--text)",
  },

  optional: {
    fontSize: "12px",
    color: "var(--text-secondary)",
  },

  uploadBox: {
    border: "2px dashed var(--success-border)",
    borderRadius: "20px",
    minHeight: "150px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(180deg, var(--card) 0%, var(--background) 100%)",
    cursor: "pointer",
  },

  uploadContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
    color: "var(--text-secondary)",
  },

  plus: {
    width: "42px",
    height: "42px",
    borderRadius: "14px",
    background: "var(--success-soft)",
    color: "var(--success-text)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "28px",
    fontWeight: "700",
  },

  uploadText: {
    fontSize: "13px",
    fontWeight: "700",
  },

  previewContainer: {
    position: "relative",
    width: "100%",
    height: "140px",
  },

  preview: {
    width: "100%",
    height: "140px",
    objectFit: "cover",
    borderRadius: "18px",
  },

  removeBtn: {
    position: "absolute",
    top: "8px",
    right: "8px",
    background: "#ef4444",
    color: "#fff",
    border: "none",
    borderRadius: "50%",
    width: "28px",
    height: "28px",
    cursor: "pointer",
    fontSize: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  checkRow: {
    display: "grid",
    gridTemplateColumns: "1fr 30px",
    alignItems: "center",
    background: "var(--background)",
    padding: "14px 16px",
    borderRadius: "16px",
    marginBottom: "10px",
    fontSize: "14px",
    border: "1px solid var(--app-border)",
  },

  checkText: {
    fontWeight: "700",
    color: "var(--text)",
  },

  symptomRow: {
    display: "grid",
    gridTemplateColumns: "1fr 40px",
    alignItems: "center",
    background: "var(--background)",
    padding: "14px 16px",
    borderRadius: "16px",
    marginBottom: "10px",
    fontSize: "14px",
    border: "1px solid var(--app-border)",
  },

  symptomLabel: {
    fontWeight: "700",
    color: "var(--text)",
  },

  switch: {
    width: "38px",
    height: "22px",
    accentColor: "var(--success-text, #2f9e62)",
    cursor: "pointer",
  },

  counterCard: {
    textAlign: "center",
    marginBottom: "12px",
    color: "var(--text-secondary)",
    background: "var(--card)",
    borderRadius: "18px",
    padding: "14px",
    border: "1px solid var(--app-border)",
  },

  errorCard: {
    background: "var(--danger-soft, #fee2e2)",
    color: "var(--danger-text, #991b1b)",
    border: "1px solid var(--danger-border, #ef4444)",
    borderRadius: "16px",
    padding: "12px 16px",
    marginBottom: "12px",
    fontSize: "14px",
    fontWeight: "600",
  },

  uploadBtn: {
    width: "100%",
    padding: "16px",
    border: "none",
    borderRadius: "18px",
    fontSize: "15px",
    fontWeight: "700",
    color: "white",
    transition: "opacity 0.2s",
  },
  selectAllBtn: {
    marginTop: "8px",
    marginBottom: "12px",
    padding: "10px 12px",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    background: "var(--background)",
    color: "var(--text)",
    fontWeight: "700",
    cursor: "pointer",
  },

  scanningInner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
  },

  spinner: {
    display: "inline-block",
    width: "16px",
    height: "16px",
    border: "2px solid rgba(255,255,255,0.4)",
    borderTopColor: "white",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },

  modal: {
    position: "absolute",
    inset: 0,
    background: "rgba(0,0,0,0.8)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },

  modalImage: {
    maxWidth: "90%",
    maxHeight: "80%",
    borderRadius: "18px",
  },

  modalClose: {
    position: "absolute",
    top: "20px",
    right: "20px",
    fontSize: "30px",
    background: "none",
    border: "none",
    color: "#fff",
    cursor: "pointer",
  },

  guideOverlay: {
    position: "absolute",
    inset: 0,
    background: "var(--overlay)",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    paddingTop: "72px",
    zIndex: 1200,
    backdropFilter: "blur(4px)",
  },

  guideModal: {
    width: "calc(100% - 32px)",
    background: "linear-gradient(180deg, var(--card) 0%, var(--background) 100%)",
    borderRadius: "24px",
    padding: "20px",
    boxShadow: "0 18px 36px rgba(0,0,0,0.18)",
    border: "1px solid var(--app-border)",
  },

  guideTitle: {
    fontSize: "20px",
    fontWeight: "700",
    color: "var(--text)",
    marginBottom: "12px",
  },

  guideText: {
    margin: "0 0 12px",
    color: "var(--text-secondary)",
    fontSize: "14px",
    lineHeight: 1.6,
  },

  guideBtn: {
    width: "100%",
    marginTop: "8px",
    padding: "14px",
    border: "none",
    borderRadius: "16px",
    background: "linear-gradient(135deg, #219653 0%, #34b566 100%)",
    color: "white",
    fontWeight: "700",
    cursor: "pointer",
  },

  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    marginTop: "12px",
  },

  fieldLabel: {
    fontSize: "13px",
    fontWeight: "700",
    color: "var(--text)",
  },

  inputWrapper: {
    background: "var(--background)",
    borderRadius: "14px",
    border: "1px solid var(--app-border)",
    padding: "10px 12px",
  },

  textInput: {
    width: "100%",
    border: "none",
    outline: "none",
    background: "transparent",
    color: "var(--text)",
    fontSize: "14px",
  },

  selectWrapper: {
    borderRadius: "14px",
    border: "1px solid var(--app-border)",
    background: "var(--background)",
    padding: "0 10px",
  },

  select: {
    width: "100%",
    height: "40px",
    border: "none",
    outline: "none",
    background: "transparent",
    color: "var(--text)",
    fontSize: "14px",
  },

  ageHint: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    marginTop: "6px",
    lineHeight: 1.4,
  },
};