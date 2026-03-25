import { useState } from "react";
import { useLanguage } from "../context/useLanguage";

export default function ScanCard({ scan, onDelete }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const { t } = useLanguage();
  const fileBase =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_FILE_BASE) ||
    "http://localhost:5000";
  const toUrl = (src) => {
    if (!src) return "";
    if (src.startsWith("http://") || src.startsWith("https://")) return src;
    return `${fileBase}/uploads/${encodeURIComponent(src)}`;
  };

  const images = [
    { src: scan.sideImage || scan.side, label: t("scanCard.side") },
    { src: scan.neckImage || scan.neck, label: t("scanCard.neck") },
    { src: scan.backImage || scan.back, label: t("scanCard.back") },
    { src: scan.legsImage || scan.legs, label: t("scanCard.legs") },
    { src: scan.underImage || scan.under, label: t("scanCard.underBelly") },
  ].filter((img) => img.src);

  const percent =
    typeof scan.lsd_percent === "number"
      ? Math.round(scan.lsd_percent)
      : null;

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.metaRow}>
          <span style={styles.metaChip}>{new Date(scan.createdAt).toLocaleDateString()}</span>
          <span style={styles.metaChip}>{new Date(scan.createdAt).toLocaleTimeString()}</span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(scan._id);
          }}
          style={styles.deleteBtn}
        >
          {t("scanCard.delete")}
        </button>
      </div>

      {(percent !== null || scan.severity) && (
        <div
          style={{
            display: "flex",
            gap: "10px",
            marginBottom: "12px",
            flexWrap: "wrap"
          }}
        >
          {percent !== null && (
            <span
              style={{
                background: "#1d4ed8",
                color: "white",
                padding: "6px 10px",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: "700"
              }}
            >
              LSD Risk {percent}%
            </span>
          )}

          {scan.severity && (
            <span
              style={{
                background: "#334155",
                color: "#e2e8f0",
                padding: "6px 10px",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: "700"
              }}
            >
              {scan.severity}
            </span>
          )}
        </div>
      )}

      {images.length > 0 ? (
        <div style={styles.grid}>
          {images.map((img, index) => (
            <div key={index} style={styles.imageWrap}>
              <img
                src={toUrl(img.src)}
                alt={img.label}
                style={styles.image}
                onClick={() => setSelectedImage(toUrl(img.src))}
              />

              <p style={styles.imageLabel}>{img.label}</p>
            </div>
          ))}
        </div>
      ) : (
        <p style={styles.emptyText}>{t("scanCard.noImages")}</p>
      )}

      {selectedImage && (
        <div onClick={() => setSelectedImage(null)} style={styles.viewer}>
          <img src={selectedImage} alt={t("scanCard.fullScan")} style={styles.viewerImage} />
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    position: "relative",
    border: "1px solid var(--app-border)",
    padding: "16px",
    borderRadius: "20px",
    background: "linear-gradient(180deg, var(--card) 0%, var(--background) 100%)",
    color: "var(--text)",
    boxShadow: "0 10px 22px rgba(42, 82, 52, 0.08)",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "14px",
  },

  metaRow: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },

  metaChip: {
    padding: "7px 10px",
    borderRadius: "999px",
    background: "var(--surface-soft-2)",
    color: "var(--text)",
    fontSize: "12px",
    fontWeight: "700",
  },

  deleteBtn: {
    border: "none",
    background: "var(--danger-soft)",
    color: "var(--danger-text)",
    borderRadius: "12px",
    padding: "10px 12px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "12px",
  },

  imageWrap: {
    textAlign: "center",
  },

  image: {
    width: "100%",
    height: "84px",
    objectFit: "cover",
    borderRadius: "12px",
    border: "1px solid var(--success-border)",
    cursor: "pointer",
    background: "var(--surface-soft)",
  },

  imageLabel: {
    marginTop: "8px",
    marginBottom: 0,
    fontWeight: "700",
    fontSize: "13px",
    color: "var(--text)",
  },

  emptyText: {
    color: "var(--text-secondary)",
    margin: 0,
  },

  viewer: {
    position: "absolute",
    inset: 0,
    background: "rgba(0,0,0,0.75)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    borderRadius: "20px",
  },

  viewerImage: {
    maxWidth: "90%",
    maxHeight: "90%",
    borderRadius: "14px",
    boxShadow: "0 0 30px rgba(0,0,0,0.35)",
  },
};
