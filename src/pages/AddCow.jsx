import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function AddCow() {
  const navigate = useNavigate();

  const [gender, setGender] = useState("Female");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [report, setReport] = useState(null);

  const [form, setForm] = useState({
    cowName: "",
    dateOfBirth: "",
    milkProduction: "",
    vaccinationsDone: "",
    vaccinationsPending: "",
  });

  const handleSubmit = async () => {

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
      alert("User not logged in");
      return;
    }

    // PHOTO VALIDATION
    if (!photo) {
      Swal.fire({
        icon: "warning",
        title: "Photo Required",
        text: "Please upload a cow photo before submitting.",
        confirmButtonColor: "#2fb765",
      });
      return;
    }

    const formData = new FormData();

    formData.append("userId", user._id);
    formData.append("cowName", form.cowName);
    formData.append("gender", gender);
    formData.append(
      "milkProduction",
      gender === "Female" ? Number(form.milkProduction) : 0
    );
    formData.append("dateOfBirth", form.dateOfBirth);
    formData.append("vaccinationsDone", form.vaccinationsDone);
    formData.append("vaccinationsPending", form.vaccinationsPending);

    formData.append("photo", photo);

    if (report) {
      formData.append("healthReport", report);
    }

    const response = await fetch("http://localhost:5000/api/cow/add", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      Swal.fire({
        icon: "success",
        title: "Cow Added 🐄",
        text: "Your cow has been added successfully!",
        confirmButtonColor: "#2fb765",
      }).then(() => {
        navigate("/home");
      });
    } else {
      alert(data.message || "Something went wrong");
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

    if (file) {
      setReport(file);
    }
  };

  return (
    <div style={styles.container}>

      {/* HEADER */}
      <div style={styles.header}>
        <span style={styles.back} onClick={() => navigate("/home")}>
          ←
        </span>

        <h2 style={styles.headerTitle}>Add Cow Details 🐄</h2>
      </div>

      <div style={styles.body}>

        {/* PHOTO */}
        <div style={styles.card}>
          <p style={styles.label}>Cow Photo *</p>

          <div style={styles.photoRow}>

            <div style={styles.photoPreview}>
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="preview"
                  style={styles.previewImg}
                />
              ) : (
                "🐄"
              )}
            </div>

            <label style={styles.uploadBtn}>
              ⬆ Upload Photo
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={handlePhotoChange}
              />
            </label>

          </div>
        </div>

        {/* NAME */}
        <div style={styles.card}>
          <input
            placeholder="e.g., Ganga, Laxmi"
            style={styles.input}
            value={form.cowName}
            onChange={(e) =>
              setForm({ ...form, cowName: e.target.value })
            }
          />
        </div>

        {/* GENDER */}
        <div style={styles.card}>

          <p style={styles.label}>Gender *</p>

          <div style={styles.genderRow}>

            <button
              type="button"
              style={
                gender === "Male"
                  ? styles.genderSelected
                  : styles.genderBtn
              }
              onClick={() => setGender("Male")}
            >
              <span style={styles.genderEmoji}>🐃</span>
              <span style={styles.genderText}>Male</span>
            </button>

            <button
              type="button"
              style={
                gender === "Female"
                  ? styles.genderSelected
                  : styles.genderBtn
              }
              onClick={() => setGender("Female")}
            >
              <span style={styles.genderEmoji}>🐄</span>
              <span style={styles.genderText}>Female</span>
            </button>

          </div>
        </div>

        {/* MILK FIELD */}
        {gender === "Female" && (
          <div style={styles.card}>
            <p style={styles.label}>
              Milk Production (Liters per day) *
            </p>

            <input
              type="number"
              style={styles.input}
              value={form.milkProduction}
              onChange={(e) =>
                setForm({
                  ...form,
                  milkProduction: e.target.value,
                })
              }
            />
          </div>
        )}

        {/* DOB */}
        <div style={styles.card}>
          <p style={styles.label}>Date of Birth *</p>

          <p style={styles.subText}>
            Age will be calculated automatically from date of birth
          </p>

          <input
            type="date"
            style={styles.input}
            value={form.dateOfBirth}
            onChange={(e) =>
              setForm({
                ...form,
                dateOfBirth: e.target.value,
              })
            }
          />
        </div>

        {/* VACCINATION DONE */}
        <div style={styles.card}>
          <p style={styles.label}>
            Number of Vaccinations Done *
          </p>

          <input
            type="number"
            min="0"
            style={styles.input}
            value={form.vaccinationsDone}
            onChange={(e) =>
              setForm({
                ...form,
                vaccinationsDone: e.target.value,
              })
            }
          />
        </div>

        {/* VACCINATION PENDING */}
        <div style={styles.card}>
          <p style={styles.label}>Vaccinations To Be Done *</p>

          <input
            type="number"
            min="0"
            style={styles.input}
            value={form.vaccinationsPending}
            onChange={(e) =>
              setForm({
                ...form,
                vaccinationsPending: e.target.value,
              })
            }
          />
        </div>

        {/* HEALTH REPORT */}
        <div style={styles.card}>
          <p style={styles.label}>
            Previous Health Report (Optional)
          </p>

          <label style={styles.uploadBox}>
            <span style={styles.uploadIcon}>⬆</span>
            Upload Past Health Report (PDF/Image)

            <input
              type="file"
              accept=".pdf,image/*"
              hidden
              onChange={handleReportChange}
            />
          </label>

          {report && (
            <div style={styles.filePreview}>
              📄 {report.name}
            </div>
          )}
        </div>

        {/* SUBMIT */}
        <button
          style={styles.submitBtn}
          onClick={handleSubmit}
        >
          ➕ Add Cow 🐄
        </button>

      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "#eafaf1",
    fontFamily: "sans-serif",
  },

  header: {
    background: "#2fb765",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  headerTitle: {
    margin: 0,
    color: "white",
  },

  back: {
    fontSize: "22px",
    cursor: "pointer",
    color: "white",
  },

  body: {
    padding: "20px",
  },

  card: {
    background: "white",
    padding: "20px",
    borderRadius: "18px",
    marginBottom: "18px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
  },

  label: {
    fontWeight: "600",
    marginBottom: "10px",
    color: "#111827",
  },

  subText: {
    fontSize: "12px",
    color: "#6b7280",
    marginBottom: "10px",
  },

  input: {
    width: "100%",
    padding: "14px",
    borderRadius: "12px",
    border: "1px solid #d1d5db",
    fontSize: "14px",
  },

  photoRow: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  uploadBtn: {
    flex: 1,
    padding: "14px",
    borderRadius: "14px",
    border: "2px dashed #86efac",
    color: "#16a34a",
    fontWeight: "600",
    cursor: "pointer",
    textAlign: "center",
  },

  genderRow: {
    display: "flex",
    gap: "15px",
  },

  genderBtn: {
    flex: 1,
    padding: "18px",
    borderRadius: "16px",
    border: "1px solid #d1d5db",
    background: "white",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "6px",
    fontSize: "20px",
  },

  genderSelected: {
    flex: 1,
    padding: "18px",
    borderRadius: "16px",
    border: "2px solid #22c55e",
    background: "#dcfce7",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "6px",
    fontSize: "20px",
  },

  genderText: {
    color: "#000",
    fontWeight: "600",
  },

  genderEmoji: {
    fontSize: "26px",
  },

  submitBtn: {
    width: "100%",
    padding: "16px",
    borderRadius: "16px",
    border: "none",
    background: "#2fb765",
    color: "white",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(47,183,101,0.4)",
  },

  previewImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "15px",
  },

  photoPreview: {
    width: "80px",
    height: "80px",
    borderRadius: "15px",
    background: "#d1fae5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "30px",
    overflow: "hidden",
  },

  uploadBox: {
    padding: "20px",
    borderRadius: "14px",
    border: "2px dashed #d1d5db",
    textAlign: "center",
    cursor: "pointer",
    color: "#6b7280",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "6px",
  },

  uploadIcon: {
    fontSize: "18px",
  },

  filePreview: {
    marginTop: "12px",
    padding: "10px 12px",
    borderRadius: "10px",
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    fontSize: "13px",
    color: "#374151",
  },
};