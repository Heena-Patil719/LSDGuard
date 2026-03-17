import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_URL = "http://localhost:8000";

export default function UploadScan() {
  const navigate = useNavigate();
  const { cowId } = useParams();
  const alertShown = useRef(false);

  useEffect(() => {
    if (!alertShown.current) {
      alert(
        "You can upload any 3 images from the available views.\n\nUploading more images improves scan accuracy."
      );
      alertShown.current = true;
    }
  }, []);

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
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState(null);

  const uploadedCount = Object.values(images).filter(Boolean).length;
  const checklistCompleted = Object.values(checklist).every(Boolean);
  const hasSideImage = Boolean(images.side);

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

  const handleScan = async () => {
    if (uploadedCount < 3 || !checklistCompleted || !hasSideImage) return;

    setScanning(true);
    setScanError(null);

    const uploadedFiles = [
      images.side,
      images.neck,
      images.back,
      images.legs,
      images.under,
    ].filter(Boolean);

    try {
      const mlForm = new FormData();
      const [img1, img2, img3] = uploadedFiles;

      mlForm.append("image1", img1);
      mlForm.append("image2", img2);
      mlForm.append("image3", img3);

      const mlRes = await fetch(`${API_URL}/predict`, {
        method: "POST",
        body: mlForm,
      });

      if (!mlRes.ok) {
        let message = "ML prediction failed";

        try {
          const errorData = await mlRes.json();
          message = errorData.detail || errorData.message || message;
        } catch {
          // Keep fallback message.
        }

        throw new Error(message);
      }

      const mlData = await mlRes.json();

      const saveForm = new FormData();
      saveForm.append("cowId", cowId);
      saveForm.append("lsd_percent", mlData.lsd_percent);
      saveForm.append("severity", mlData.severity);
      saveForm.append("daylight", checklist.daylight);
      saveForm.append("centered", checklist.centered);
      saveForm.append("clear", checklist.clear);

      Object.keys(images).forEach((key) => {
        if (images[key]) {
          saveForm.append(key, images[key]);
        }
      });

      const saveRes = await fetch("http://localhost:3000/api/scan/upload", {
        method: "POST",
        body: saveForm,
      });

      if (!saveRes.ok) {
        throw new Error("Saving scan failed");
      }

      const savedData = await saveRes.json();
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const previewUrl = uploadedFiles[0]
        ? URL.createObjectURL(uploadedFiles[0])
        : "";

      navigate(`/scan-result/${cowId}`, {
        state: {
          result: mlData,
          previewImage: previewUrl,
          reportDate: new Date().toLocaleDateString(),
          village: storedUser.location || storedUser.village || "",
          scan: savedData.scan,
        },
      });
    } catch (err) {
      console.error(err);
      const message =
        err?.message === "Plz put cow images only."
          ? "Plz put cow images only."
          : "Scan failed. Make sure the ML server is running on port 8000.";

      setScanError(message);

      if (err?.message === "Plz put cow images only.") {
        alert("Plz put cow images only.");
      }
    } finally {
      setScanning(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>
          Back
        </button>
        <h2 style={{ margin: 0 }}>Upload Cow Images</h2>
      </div>

      <div style={styles.list}>
        <UploadTile
          title="Side View"
          image={images.side}
          onChange={(e) => handleUpload(e, "side")}
          onDrop={(e) => handleDrop(e, "side")}
          onRemove={() => removeImage("side")}
          onPreview={(img) => setPreviewImage(img)}
        />
        <UploadTile
          title="Neck"
          image={images.neck}
          onChange={(e) => handleUpload(e, "neck")}
          onDrop={(e) => handleDrop(e, "neck")}
          onRemove={() => removeImage("neck")}
          onPreview={(img) => setPreviewImage(img)}
        />
        <UploadTile
          title="Back"
          image={images.back}
          onChange={(e) => handleUpload(e, "back")}
          onDrop={(e) => handleDrop(e, "back")}
          onRemove={() => removeImage("back")}
          onPreview={(img) => setPreviewImage(img)}
        />
        <UploadTile
          title="Legs"
          image={images.legs}
          onChange={(e) => handleUpload(e, "legs")}
          onDrop={(e) => handleDrop(e, "legs")}
          onRemove={() => removeImage("legs")}
          onPreview={(img) => setPreviewImage(img)}
        />
        <UploadTile
          title="Under"
          optional
          image={images.under}
          onChange={(e) => handleUpload(e, "under")}
          onDrop={(e) => handleDrop(e, "under")}
          onRemove={() => removeImage("under")}
          onPreview={(img) => setPreviewImage(img)}
        />
      </div>

      <div style={styles.card}>
        <h3 style={{ marginBottom: 14 }}>Checklist</h3>
        {[
          { key: "daylight", label: "Daylight" },
          { key: "centered", label: "Cow centered" },
          { key: "clear", label: "Clear skin" },
        ].map(({ key, label }) => (
          <label key={key} style={styles.checkRow}>
            <span style={styles.checkText}>{label}</span>
            <input
              type="checkbox"
              checked={checklist[key]}
              onChange={(e) =>
                setChecklist({ ...checklist, [key]: e.target.checked })
              }
            />
          </label>
        ))}
      </div>

      <p style={styles.counter}>Uploaded {uploadedCount} / 3 images required</p>

      {!hasSideImage && (
        <p style={styles.helperText}>
          Please upload the `Side View` image. It is required to confirm the scan
          is actually a cow.
        </p>
      )}

      <button
        style={{
          ...styles.uploadBtn,
          background:
            uploadedCount >= 3 && checklistCompleted && hasSideImage
              ? "var(--primary)"
              : "#d1d5db",
        }}
        disabled={uploadedCount < 3 || !checklistCompleted || !hasSideImage || scanning}
        onClick={handleScan}
      >
        {scanning
          ? "Analyzing images..."
          : !hasSideImage
          ? "Upload Side View First"
          : uploadedCount < 3
          ? `Upload ${3 - uploadedCount} more image(s)`
          : !checklistCompleted
          ? "Complete checklist"
          : "Upload & Scan"}
      </button>

      {scanning && (
        <div style={styles.loadingBox}>
          <div style={styles.spinner} />
          <p style={styles.loadingText}>Running AI detection...</p>
        </div>
      )}

      {scanError && (
        <div style={styles.errorBox}>
          <span>{scanError}</span>
        </div>
      )}

      {previewImage && (
        <div style={styles.modal} onClick={() => setPreviewImage(null)}>
          <img src={previewImage} style={styles.modalImage} alt="preview" />
          <button style={styles.modalClose} onClick={() => setPreviewImage(null)}>
            X
          </button>
        </div>
      )}
    </div>
  );
}

function UploadTile({ title, optional, image, onChange, onDrop, onRemove, onPreview }) {
  return (
    <div style={styles.card}>
      <div style={styles.tileHeader}>
        <span>{title}</span>
        {optional && <span style={styles.optional}>Optional</span>}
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
                onPreview(URL.createObjectURL(image));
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
              X
            </button>
          </div>
        ) : (
          <div style={styles.uploadContent}>
            <span style={styles.plus}>+</span>
            <span style={styles.uploadText}>Upload or Drag Image</span>
          </div>
        )}
      </label>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "520px",
    margin: "auto",
    padding: "20px",
    background: "var(--background)",
    minHeight: "100vh",
    fontFamily: "sans-serif",
    color: "var(--text)",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "20px",
  },
  backBtn: {
    border: "none",
    background: "var(--card)",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    color: "var(--text)",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    marginBottom: "20px",
  },
  card: {
    background: "var(--card)",
    padding: "16px",
    borderRadius: "14px",
  },
  tileHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "10px",
    fontWeight: "600",
  },
  optional: {
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  uploadBox: {
    border: "1.5px solid #ffffff",
    borderRadius: "12px",
    height: "150px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#0f172a",
    cursor: "pointer",
  },
  uploadContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "6px",
    color: "var(--text-secondary)",
  },
  plus: { fontSize: "28px" },
  uploadText: { fontSize: "13px" },
  previewContainer: {
    position: "relative",
    width: "100%",
    height: "140px",
  },
  preview: {
    width: "100%",
    height: "140px",
    objectFit: "cover",
    borderRadius: "10px",
    cursor: "zoom-in",
  },
  removeBtn: {
    position: "absolute",
    top: "8px",
    right: "8px",
    background: "#ef4444",
    color: "#fff",
    border: "none",
    borderRadius: "50%",
    width: "26px",
    height: "26px",
    cursor: "pointer",
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  checkRow: {
    display: "grid",
    gridTemplateColumns: "1fr 30px",
    alignItems: "center",
    background: "var(--input)",
    padding: "12px 16px",
    borderRadius: "10px",
    marginBottom: "10px",
    fontSize: "14px",
  },
  checkText: {
    fontWeight: "500",
  },
  counter: {
    textAlign: "center",
    marginBottom: "12px",
    color: "var(--text-secondary)",
  },
  helperText: {
    textAlign: "center",
    marginBottom: "12px",
    color: "#b45309",
    fontSize: "13px",
    lineHeight: 1.5,
  },
  uploadBtn: {
    width: "100%",
    padding: "14px",
    border: "none",
    borderRadius: "12px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    color: "#fff",
  },
  loadingBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "24px 0",
  },
  loadingText: {
    marginTop: "12px",
    color: "var(--text-secondary)",
    fontSize: "14px",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #334155",
    borderTop: "4px solid var(--primary, #6366f1)",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  errorBox: {
    marginTop: "14px",
    padding: "12px 16px",
    background: "#ef444420",
    border: "1px solid #ef4444",
    borderRadius: "10px",
    color: "#ef4444",
    fontSize: "14px",
  },
  modal: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.85)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalImage: {
    maxWidth: "90%",
    maxHeight: "90%",
    borderRadius: "10px",
  },
  modalClose: {
    position: "absolute",
    top: "20px",
    right: "30px",
    fontSize: "24px",
    background: "none",
    border: "none",
    color: "#fff",
    cursor: "pointer",
  },
};

if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
  document.head.appendChild(style);
}
