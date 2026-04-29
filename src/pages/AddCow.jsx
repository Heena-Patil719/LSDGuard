import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { useLanguage } from "../context/useLanguage";

export default function AddCow() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [gender, setGender] = useState("Female");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  // Missed/overdue slots
  const [vaccinationSlots, setVaccinationSlots] = useState([]);

  const [form, setForm] = useState({
    cowName: "",
    dateOfBirth: "",
    milkProduction: "",
    vaccinationsDone: "",
    vaccinationsPending: "",
    pendingVaccinationDate: "",
    pendingVaccinationDoctor: "",
    lastVaccinationDate: "",
    lastVaccinationDoctor: "",
  });

  // When pending count changes, grow/shrink the slots array
  const handlePendingChange = (e) => {
    const raw = e.target.value;
    const count = Math.max(0, Number(raw || 0));
    setForm((prev) => ({
      ...prev,
      vaccinationsPending: raw,
      pendingVaccinationDate: count > 0 ? prev.pendingVaccinationDate : "",
      pendingVaccinationDoctor: count > 0 ? prev.pendingVaccinationDoctor : "",
    }));
    setVaccinationSlots((prev) => {
      if (count === 0) return [];
      if (count > prev.length) {
        const extras = Array.from({ length: count - prev.length }, () => ({
          date: "",
          time: "",
          doctor: "",
        }));
        return [...prev, ...extras];
      }
      return prev.slice(0, count);
    });
  };

  const updateSlot = (index, field, value) => {
    setVaccinationSlots((prev) =>
      prev.map((slot, i) => (i === index ? { ...slot, [field]: value } : slot))
    );
  };


  const handleSubmit = async () => {
    if (loading) return;

    const user = JSON.parse(localStorage.getItem("user"));
    const pendingCount = Number(form.vaccinationsPending || 0);

    if (!user) {
      alert(t("addCow.userNotLoggedIn"));
      return;
    }

    if (!photo) {
      Swal.fire({
        icon: "warning",
        title: t("addCow.photoRequiredTitle"),
        text: t("addCow.photoRequiredText"),
        confirmButtonColor: "#2fb765",
      });
      return;
    }

    const lastDateSet = Boolean(form.lastVaccinationDate);
    const lastDoctorSet = Boolean(form.lastVaccinationDoctor.trim());
    if (lastDateSet !== lastDoctorSet) {
      Swal.fire({
        icon: "warning",
        title: t("addCow.completeVaccinationDetailsTitle"),
        text: t("addCow.completeVaccinationDetailsText"),
        confirmButtonColor: "#2fb765",
      });
      return;
    }

    // Validate every slot has date, time and doctor
    if (pendingCount > 0) {
      for (let i = 0; i < vaccinationSlots.length; i++) {
        const slot = vaccinationSlots[i];
        if (!slot.date || !slot.time) {
          Swal.fire({
            icon: "warning",
            title: t("addCow.pendingDateRequiredTitle"),
            text: t("addCow.pendingDateRequiredSlot", { count: i + 1 }),
            confirmButtonColor: "#2fb765",
          });
          return;
        }
        if (!slot.doctor.trim()) {
          Swal.fire({
            icon: "warning",
            title: t("addCow.doctorRequiredTitle"),
            text: t("addCow.doctorRequiredSlot", { count: i + 1 }),
            confirmButtonColor: "#2fb765",
          });
          return;
        }
      }
    }

    // --- Add next due vaccination slot if last vaccination is set ---
    let updatedSlots = [...vaccinationSlots];
    if (form.lastVaccinationDate && form.lastVaccinationDoctor.trim()) {
      const lastDate = new Date(form.lastVaccinationDate);
      if (!Number.isNaN(lastDate.getTime())) {
        const nextDate = new Date(lastDate);
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        const nextDateStr = nextDate.toISOString().slice(0, 10); // yyyy-mm-dd
        // Only add if not already present
        const alreadyExists = updatedSlots.some(
          (slot) => slot.date === nextDateStr && slot.doctor === form.lastVaccinationDoctor.trim()
        );
        if (!alreadyExists) {
          updatedSlots.push({
            date: nextDateStr,
            time: "09:00", // default time
            doctor: form.lastVaccinationDoctor.trim(),
            status: "upcoming,pending", // if your backend expects a status
          });
        }
      }
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("userId", user._id);
    formData.append("cowName", form.cowName);
    formData.append("gender", gender);
    formData.append("milkProduction", gender === "Female" ? Number(form.milkProduction) : 0);
    formData.append("dateOfBirth", form.dateOfBirth);
    formData.append("vaccinationsDone", form.vaccinationsDone);
    formData.append("vaccinationsPending", form.vaccinationsPending);

    // Send first slot into legacy fields so backend stays unchanged
    if (pendingCount > 0 && updatedSlots.length > 0) {
      const first = updatedSlots[0];
      const combined = first.date && first.time ? `${first.date}T${first.time}` : "";
      formData.append("pendingVaccinationDate", combined);
      formData.append("pendingVaccinationDoctor", first.doctor.trim());
    } else {
      formData.append("pendingVaccinationDate", "");
      formData.append("pendingVaccinationDoctor", "");
    }

    formData.append("lastVaccinationDate", form.lastVaccinationDate);
    formData.append("lastVaccinationDoctor", form.lastVaccinationDoctor.trim());
    // Send full slots array as JSON
    formData.append("vaccinationSlots", JSON.stringify(updatedSlots));

    formData.append("photo", photo);
    if (report) formData.append("healthReport", report);

    try {
      const response = await fetch("http://localhost:5000/api/cow/add", {
        method: "POST",
        body: formData,
      });

      const rawText = await response.text();
      let data = {};
      try { data = JSON.parse(rawText); } catch (_) {}

      if (response.ok) {
        await Swal.fire({
          icon: "success",
          title: t("addCow.cowAddedTitle"),
          text: t("addCow.cowAddedText"),
          confirmButtonColor: "#2fb765",
          timer: 2000,
          timerProgressBar: true,
        });
        navigate("/home");
      } else {
        alert(data.message || t("addCow.somethingWentWrong"));
      }
    } catch (err) {
      console.error("ADD COW ERROR:", err);
      alert(t("addCow.somethingWentWrong"));
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleReportChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      e.target.value = "";
      Swal.fire({
        icon: "warning",
        title: t("addCow.invalidFileTitle", "Invalid File"),
        text: t(
          "addCow.invalidFileText",
          "Please upload a file with one of these extensions: PNG, JPG, JPEG, or PDF.",
        ),
        confirmButtonColor: "#2fb765",
      });
      return;
    }

    setReport(file);
  };

  const getNextVaccinationInfo = (dateString) => {
    if (!dateString) {
      return {
        label: t("addCow.noVaccinationRecord"),
        status: t("addCow.addLastVaccinationDate"),
        dueDateString: t("addCow.notAvailableYet"),
        days: null,
      };
    }

    const lastDate = new Date(dateString);
    if (Number.isNaN(lastDate.getTime())) {
      return {
        label: t("addCow.invalidVaccinationDate"),
        status: t("addCow.verifyDateFormat"),
        dueDateString: t("addCow.invalidDate"),
        days: null,
      };
    }

    const nextDate = new Date(lastDate);
    nextDate.setFullYear(nextDate.getFullYear() + 1);
    const now = new Date();
    const diffDays = Math.ceil((nextDate - now) / (1000 * 60 * 60 * 24));
    const dueDateString = nextDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    let status = "";
    if (diffDays <= 0) {
      status = t("addCow.vaccinationDueNow");
    } else if (diffDays <= 30) {
      status = t("addCow.nextVaccinationDueIn", { count: diffDays });
    } else {
      status = t("addCow.nextVaccinationDueOn", { date: dueDateString });
    }

    return {
      label: t("addCow.nextDoseScheduled"),
      status,
      dueDateString,
      days: diffDays,
    };
  };

  const pendingCount = Number(form.vaccinationsPending || 0);
  const nextVaccination = getNextVaccinationInfo(form.lastVaccinationDate);

  return (
    <div style={styles.container}>
      {/* ── Hero ── */}
      <div style={styles.hero}>
        <button style={styles.back} onClick={() => navigate("/home")}>←</button>
        <div>
          <div style={styles.eyebrow}>{t("addCow.eyebrow")}</div>
          <h2 style={styles.heroTitle}>{t("addCow.title")}</h2>
          <p style={styles.heroText}>{t("addCow.heroText")}</p>
        </div>
      </div>

      <div style={styles.body}>

        {/* ── STEP 1 · Photo ── */}
        <StepLabel number="1" title={t("addCow.cowPhoto")} />
        <div style={styles.card}>
          <div style={styles.photoRow}>
            <div style={styles.photoPreview}>
              {photoPreview
                ? <img src={photoPreview} alt="preview" style={styles.previewImg} />
                : t("common.cow")}
            </div>
            <label style={styles.uploadBtn}>
              {t("addCow.uploadPhoto")}
              <input type="file" accept="image/*" hidden onChange={handlePhotoChange} />
            </label>
          </div>
        </div>

        {/* ── STEP 2 · Basic Info ── */}
        <StepLabel number="2" title={t("addCow.basicInfo")} />

        <div style={styles.card}>
          <p style={styles.label}>{t("addCow.cowName")}</p>
          <input
            placeholder={t("addCow.cowNamePlaceholder")}
            style={styles.input}
            value={form.cowName}
            onChange={(e) => setForm({ ...form, cowName: e.target.value })}
          />
        </div>

        <div style={styles.card}>
          <p style={styles.label}>{t("addCow.gender")}</p>
          <div style={styles.genderRow}>
            <button
              type="button"
              style={gender === "Male" ? styles.genderSelected : styles.genderBtn}
              onClick={() => setGender("Male")}
            >
              <span style={styles.genderEmoji}>M</span>
              <span style={styles.genderText}>{t("common.male")}</span>
            </button>
            <button
              type="button"
              style={gender === "Female" ? styles.genderSelected : styles.genderBtn}
              onClick={() => setGender("Female")}
            >
              <span style={styles.genderEmoji}>F</span>
              <span style={styles.genderText}>{t("common.female")}</span>
            </button>
          </div>
        </div>

        {gender === "Female" && (
          <div style={styles.card}>
            <p style={styles.label}>{t("addCow.milkProduction")}</p>
            <input
              type="number"
              style={styles.input}
              value={form.milkProduction}
              onChange={(e) => setForm({ ...form, milkProduction: e.target.value })}
            />
          </div>
        )}

        <div style={styles.card}>
          <p style={styles.label}>{t("addCow.dateOfBirth")}</p>
          <p style={styles.subText}>{t("addCow.dateHint")}</p>
          <input
            type="date"
            style={styles.input}
            value={form.dateOfBirth}
            onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
          />
        </div>

        {/* ── STEP 3 · Vaccination Status ── */}
        <StepLabel number="3" title={t("addCow.vaccinationStatus")} />

        {/* --- A. Vaccinations Done --- */}
        <div style={styles.card}>
          <p style={styles.label}>{t("addCow.lastVaccinationDate")}</p>
          <p style={styles.subText}>
            {t("addCow.lastVaccinationHint")}
          </p>
          <div style={styles.slotRow}>
            <div style={styles.slotField}>
              <label style={styles.fieldLabel}>{t("addCow.lastVaccinationDate")}</label>
              <input
                type="date"
                style={styles.input}
                value={form.lastVaccinationDate}
                onChange={(e) => setForm({ ...form, lastVaccinationDate: e.target.value })}
              />
            </div>
            <div style={styles.slotField}>
              <label style={styles.fieldLabel}>{t("addCow.lastVaccinationDoctor")}</label>
              <input
                type="text"
                placeholder={t("addCow.doctorNamePlaceholder")}
                style={styles.input}
                value={form.lastVaccinationDoctor}
                onChange={(e) => setForm({ ...form, lastVaccinationDoctor: e.target.value })}
              />
            </div>
          </div>
          <div style={styles.nextDueCard}>
            <div style={styles.nextDueLabel}>{t("addCow.nextVaccinationDue")}</div>
            <div style={styles.nextDueValue}>{nextVaccination.dueDateString}</div>
              <div style={{ ...styles.nextDueStatus, color: form.lastVaccinationDate && nextVaccination.days !== null ? nextVaccination.days <= 30 ? "#b91c1c" : "var(--text-secondary)" : "var(--text-secondary)" }}>
                {nextVaccination.status.replace(/\{\{date\}\}/g, "").replace(/^Next vaccination due on .*/, "")}
              </div>
          </div>
        </div>

        {/* ── STEP 6 · Health Report ── */}

        <StepLabel number="6" title={t("addCow.previousHealthReport")} />
        <div style={styles.card}>
          <div style={{ marginBottom: 8, fontSize: 12, color: "#888" }}>
            (PDF or image file, max 2MB recommended. Only upload clear images or readable PDFs of the health report.)
          </div>
          <label style={styles.uploadBox}>
            <span style={styles.uploadIcon}>+</span>
            {t("addCow.uploadPastReport")}
            <input type="file" accept=".pdf,image/*" hidden onChange={handleReportChange} />
          </label>
          {report && <div style={styles.filePreview}>{report.name}</div>}
        </div>

        {/* ── Submit ── */}
        <button
          type="button"
          style={{
            ...styles.submitBtn,
            opacity: loading ? 0.6 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? t("addCow.adding") : t("addCow.addCow")}
        </button>
      </div>
    </div>
  );
}

/* ── Step label component ─────────────────────────────────────────────── */
function StepLabel({ number, title }) {
  return (
    <div style={stepStyles.wrap}>
      <div style={stepStyles.circle}>{number}</div>
      <span style={stepStyles.title}>{title}</span>
      <div style={stepStyles.line} />
    </div>
  );
}

const stepStyles = {
  wrap: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    margin: "20px 0 10px",
  },
  circle: {
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #219653 0%, #34b566 100%)",
    color: "white",
    fontSize: "13px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 4px 10px rgba(47,183,101,0.3)",
  },
  title: {
    fontSize: "14px",
    fontWeight: "700",
    color: "var(--text)",
    whiteSpace: "nowrap",
  },
  line: {
    flex: 1,
    height: "1px",
    background: "var(--app-border)",
  },
};

const styles = {
  container: {
    minHeight: "100vh",
    background: "var(--background)",
    color: "var(--text)",
    fontFamily: "Georgia, 'Times New Roman', serif",
  },
  hero: {
    margin: "16px",
    padding: "18px",
    borderRadius: "28px",
    background: "linear-gradient(135deg, #218a4d 0%, #39b86b 100%)",
    color: "white",
    boxShadow: "0 18px 34px rgba(33, 138, 77, 0.2)",
  },
  eyebrow: {
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontWeight: "700",
    opacity: 0.85,
  },
  heroTitle: { margin: "10px 0 6px", fontSize: "28px" },
  heroText: { margin: 0, fontSize: "14px", lineHeight: 1.6, color: "rgba(255,255,255,0.88)" },
  back: {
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
  body: { padding: "0 16px 24px" },
  card: {
    background: "var(--card)",
    padding: "18px",
    borderRadius: "24px",
    marginBottom: "14px",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
    border: "1px solid var(--app-border)",
  },
  // Vaccination slot card — green border to differentiate
  vacSlotCard: {
    background: "var(--card)",
    padding: "18px",
    borderRadius: "24px",
    marginBottom: "14px",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
    border: "2px solid var(--success-border)",
  },
  vacSlotHeader: { marginBottom: "14px" },
  vacSlotBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    background: "var(--success-soft)",
    color: "var(--success-text)",
    padding: "7px 14px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "700",
    marginBottom: "6px",
  },
  vacSlotHint: {
    margin: "6px 0 0",
    fontSize: "12px",
    color: "var(--text-secondary)",
    lineHeight: 1.5,
  },
  slotRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
    marginBottom: "0",
  },
  slotField: { display: "flex", flexDirection: "column" },
  label: { margin: "0 0 10px", fontWeight: "700", fontSize: "14px", color: "var(--text)" },
  subText: { fontSize: "12px", color: "var(--text-secondary)", marginBottom: "10px" },
  fieldLabel: { display: "block", marginBottom: "8px", fontSize: "12px", fontWeight: "700", color: "var(--text-secondary)" },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px 15px",
    borderRadius: "16px",
    border: "1px solid var(--app-border)",
    background: "var(--input)",
    fontSize: "14px",
    color: "var(--text)",
  },
  pendingFieldGroup: { marginTop: "12px" },
  slotCountBadgeWarn: {
    background: "var(--warning-soft)",
    color: "var(--warning-text)",
    border: "1px solid var(--warning-border)",
  },
  vacSlotCardWarn: {
    background: "var(--card)",
    padding: "18px",
    borderRadius: "24px",
    marginBottom: "14px",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
    border: "2px solid var(--warning-border)",
  },
  vacSlotBadgeWarn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    background: "var(--warning-soft)",
    color: "var(--warning-text)",
    padding: "7px 14px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "700",
    marginBottom: "6px",
  },
  slotCountBadge: {
    marginTop: "12px",
    padding: "10px 14px",
    borderRadius: "14px",
    background: "var(--success-soft)",
    color: "var(--success-text)",
    fontSize: "13px",
    fontWeight: "700",
    textAlign: "center",
    border: "1px solid var(--success-border)",
  },
  nextDueCard: {
    marginTop: "14px",
    padding: "14px",
    borderRadius: "18px",
    background: "var(--background)",
    border: "1px solid var(--app-border)",
  },
  nextDueLabel: {
    fontSize: "12px",
    fontWeight: "700",
    color: "var(--text-secondary)",
    marginBottom: "8px",
  },
  nextDueValue: {
    fontSize: "16px",
    fontWeight: "700",
    color: "var(--text)",
    marginBottom: "6px",
  },
  nextDueStatus: {
    fontSize: "13px",
    fontWeight: "700",
    lineHeight: 1.5,
  },
  photoRow: { display: "flex", alignItems: "center", gap: "14px" },
  uploadBtn: {
    flex: 1,
    padding: "16px",
    borderRadius: "18px",
    border: "2px dashed var(--success-border)",
    color: "var(--success-text)",
    fontWeight: "700",
    cursor: "pointer",
    textAlign: "center",
    background: "var(--background)",
  },
  genderRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" },
  genderBtn: {
    padding: "18px",
    borderRadius: "18px",
    border: "1px solid var(--app-border)",
    background: "var(--background)",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
  },
  genderSelected: {
    padding: "18px",
    borderRadius: "18px",
    border: "2px solid #2fb765",
    background: "var(--success-soft)",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
  },
  genderText: { color: "var(--text)", fontWeight: "700" },
  genderEmoji: {
    width: "40px",
    height: "40px",
    borderRadius: "14px",
    background: "var(--success-soft)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    color: "var(--success-text)",
  },
  submitBtn: {
    width: "100%",
    padding: "16px",
    borderRadius: "18px",
    border: "none",
    background: "linear-gradient(135deg, #219653 0%, #34b566 100%)",
    color: "white",
    fontSize: "15px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 16px 26px rgba(47,183,101,0.24)",
  },
  previewImg: { width: "100%", height: "100%", objectFit: "cover", borderRadius: "22px" },
  photoPreview: {
    width: "92px",
    height: "92px",
    borderRadius: "22px",
    background: "linear-gradient(135deg, var(--success-soft-2) 0%, var(--success-soft) 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    fontWeight: "700",
    color: "var(--success-text)",
    overflow: "hidden",
  },
  uploadBox: {
    padding: "24px 18px",
    borderRadius: "18px",
    border: "2px dashed var(--success-border)",
    textAlign: "center",
    cursor: "pointer",
    color: "var(--text-secondary)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
    background: "var(--background)",
  },
  uploadIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "12px",
    background: "var(--success-soft)",
    color: "var(--success-text)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    fontWeight: "700",
  },
  filePreview: {
    marginTop: "12px",
    padding: "12px 14px",
    borderRadius: "14px",
    background: "var(--background)",
    border: "1px solid var(--app-border)",
    fontSize: "13px",
    color: "var(--text)",
  },
};
