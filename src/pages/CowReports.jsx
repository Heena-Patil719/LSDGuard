import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCow, getCowScans } from "../services/api";
import { useLanguage } from "../context/useLanguage";
import { useTranslatedText } from "../hooks/useTranslatedText";
import { getUploadedFileUrl } from "../utils/image";

export default function CowReports() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [cow, setCow] = useState(null);
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAllDoctorReports, setShowAllDoctorReports] = useState(false);
  const [showAllAppReports, setShowAllAppReports] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [openingScanId, setOpeningScanId] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const displayName = useTranslatedText(cow?.cowName || "");

  useEffect(() => {
    loadReports();
  }, [id, t]);

  const loadReports = async () => {
    setActionError(null);
    setLoading(true);
    try {
      const cowData = await getCow(id);
      const scanData = await getCowScans(id);
      setCow(cowData);
      setScans(Array.isArray(scanData) ? scanData : []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(t("cowReports.loadFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDoctorReport = async (file) => {
    const confirmed = window.confirm(
      t("cowReports.confirmDeleteReport"),
    );
    if (!confirmed) return;

    setActionError(null);
    try {
      let res = await fetch(
        `http://localhost:5000/api/cow/${id}/report?filename=${encodeURIComponent(file)}`,
        { method: "DELETE" },
      );

      if (!res.ok) {
        res = await fetch(`http://localhost:5000/api/cow/${id}/report/delete`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: file }),
        });
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || data.error || "Delete failed");
      }

      const data = await res.json();
      setCow((prev) => ({
        ...prev,
        healthReport: data.healthReport || null,
        doctorReports: Array.isArray(data.doctorReports) ? data.doctorReports : [],
      }));
    } catch (err) {
      console.error(err);
      setActionError(err.message || "Could not delete report");
    }
  };

  const handleDeleteAppReport = async (scanId) => {
    const confirmed = window.confirm(
      t("cowDetails.confirmDeleteScan", "Delete this scan?"),
    );
    if (!confirmed) return;

    setActionError(null);
    try {
      let res = await fetch(`http://localhost:5000/api/scan/${scanId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        res = await fetch(`http://localhost:5000/api/scan/${scanId}/delete`, {
          method: "POST",
        });
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || data.error || "Delete failed");
      }

      setScans((prev) => prev.filter((scan) => scan._id !== scanId));
    } catch (err) {
      console.error(err);
      setActionError(err.message || "Could not delete report");
    }
  };

  const buildRemedies = (severity, symptoms = {}) => {
    const level = (severity || "None").toString().toLowerCase();
    const flags = symptoms || {};
    const commonTopical = {
      title: "Neem + Turmeric Paste",
      steps:
        "Grind neem leaves, mix with turmeric + little coconut/sesame oil; clean lesions and dab once daily.",
      purpose: "Topical antimicrobial + anti-inflammatory support.",
      evidence: "Ethnoveterinary use of neem/turmeric on cattle skin lesions.",
    };
    const garlicOil = {
      title: "Garlic-Neem Oil Dab",
      steps:
        "Warm coconut/sesame oil with crushed garlic + neem leaves; cool, strain, dab to protect lesions and repel flies.",
      purpose: "Protects wounds and discourages secondary infection.",
      evidence: "Traditional livestock wound dressing.",
    };
    const kadha = {
      title: "Herbal Support Drink",
      steps:
        "Crush tulsi + neem + garlic + black pepper; mix with jaggery and water; offer small cup with feed once daily.",
      purpose: "Immune support while awaiting veterinary care.",
      evidence: "Oral herbal mixtures noted in LSD field guidance.",
    };
    if (level === "severe") return [commonTopical, garlicOil, kadha];
    if (level === "moderate") return [commonTopical, kadha];
    if (level === "mild") return [commonTopical];
    const anySkin =
      flags.discharge || flags.fever || flags.eatingLess || flags.milkReduced;
    return anySkin ? [commonTopical] : [];
  };

  const handleOpenAppReport = async (scan) => {
    setActionError(null);
    setOpeningScanId(scan._id);

    try {
      const created = new Date(scan.createdAt);
      const severityLabel = (scan.severity || "None").toString();
      const symptoms = {
        fever: scan.symptom_fever || scan.earlySymptoms?.fever,
        milkReduced: scan.symptom_milkReduced || scan.earlySymptoms?.milkReduced,
        eatingLess: scan.symptom_eatingLess || scan.earlySymptoms?.eatingLess,
        discharge: scan.symptom_discharge || scan.earlySymptoms?.discharge,
      };
      const remedies =
        Array.isArray(scan.remedies) && scan.remedies.length > 0
          ? scan.remedies
          : buildRemedies(severityLabel, symptoms);

      navigate(`/scan-result/${scan.cowId || id}`, {
        state: {
          cowId: scan.cowId || id,
          lsd_percent: scan.lsd_percent ?? scan.avg_score ?? 0,
          severity: severityLabel.charAt(0).toUpperCase() + severityLabel.slice(1),
          per_image: scan.per_image,
          per_image_severity: scan.per_image_severity,
          visibility_scores: scan.visibility_scores,
          reportDate: created.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          village: scan.villageName || cow?.ownerName || "Unknown",
          villageName: scan.villageName || "",
          animalAge: scan.animalAge,
          earlySymptoms: scan.earlySymptoms,
          remedies,
          remedySource: scan.remedySource || "static",
          remedyModel: scan.remedyModel || "",
          preview: getUploadedFileUrl(scan.side || scan.neck || scan.back || scan.legs || scan.under),
          ownerName: cow?.ownerName || "",
        },
      });
    } catch (err) {
      console.error(err);
      setActionError(err.message || "Could not open report");
    } finally {
      setOpeningScanId(null);
    }
  };

  const handleOpenImagePreview = (filename, label) => {
    if (!filename) return;
    setPreviewImage({
      src: getUploadedFileUrl(filename),
      label: label || "Preview",
    });
  };

  if (loading) return <div style={styles.page}>{t("cowDetails.loading")}</div>;
  if (error) return <div style={styles.page}>{error}</div>;
  if (!cow) return <div style={styles.page}>{t("cowReports.noCowFound")}</div>;

  const doctorReports = (() => {
    const arr = Array.isArray(cow.doctorReports) ? [...cow.doctorReports] : [];
    if (cow.healthReport && !arr.includes(cow.healthReport)) arr.unshift(cow.healthReport);
    return arr;
  })();
  const sortedScans = [...scans].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const visibleDoctorReports = showAllDoctorReports ? doctorReports : doctorReports.slice(0, 3);
  const visibleScans = showAllAppReports ? sortedScans : sortedScans.slice(0, 3);
  const getDisplayFileName = (file) => {
    if (!file) return "";
    const clean = String(file).split("?")[0];
    const fileName = clean.split("/").filter(Boolean).pop() || clean;
    return decodeURIComponent(fileName);
  };

  return (
    <>
    <div style={styles.page}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>←</button>
        <div>
          <div style={styles.eyebrow}>{t("cowDetails.reports")}</div>
          <h2 style={styles.title}>{displayName}</h2>
          <p style={styles.sub}>{t("cowReports.reportPageSub")}</p>
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.sectionTitle}>{t("cowReports.doctorReport")}</div>
        {actionError ? <div style={styles.errorText}>{actionError}</div> : null}
        {doctorReports.length === 0 ? (
          <div style={styles.muted}>{t("cowReports.noDoctorReport")}</div>
        ) : (
          <>
          {visibleDoctorReports.map((file, idx) => (
            <div key={file} style={styles.docRow}>
              <div style={styles.docInfo}>
                <div style={styles.docIndex}>#{idx + 1}</div>
                <div style={styles.pdfName} title={file}>{getDisplayFileName(file)}</div>
              </div>
              <div style={styles.rowActions}>
                <a
                  href={getUploadedFileUrl(file)}
                  target="_blank"
                  rel="noreferrer"
                  style={styles.docBtn}
                >
                  {t("cowDetails.viewReport")}
                </a>
                <button
                  type="button"
                  style={styles.deleteBtn}
                  onClick={() => handleDeleteDoctorReport(file)}
                >
                  {t("common.delete")}
                </button>
              </div>
            </div>
          ))}
          {doctorReports.length > 3 && (
            <button
              type="button"
              style={styles.viewAllBtn}
              onClick={() => setShowAllDoctorReports((v) => !v)}
            >
              {showAllDoctorReports ? t("common.showLess") : t("common.viewAll")}
            </button>
          )}
          </>
        )}
      </div>

      <div style={styles.card}>
        <div style={styles.sectionTitle}>{t("cowReports.aiReports")}</div>
        {actionError ? <div style={styles.errorText}>{actionError}</div> : null}
        {sortedScans.length === 0 && (
          <div style={styles.muted}>{t("cowReports.noScans")}</div>
        )}
        {visibleScans.map((scan) => {
          const created = new Date(scan.createdAt);
          const prettyDate = created.toLocaleString();
          return (
            <div key={scan._id} style={styles.scanRow}>
              <div key={scan._id} style={styles.scanCard}>
  <div style={styles.scanHeader}>
    <div style={styles.badge}>{prettyDate}</div>
    <div style={styles.severity}>{scan.severity || t("scanResult.unknown")}</div>
    <div style={styles.percent}>
      {t("scanResult.riskLabel")} {Number(scan.lsd_percent || 0).toFixed(1)}%
    </div>
  </div>

  {scan.avg_score !== undefined && (
    <div style={styles.avg}>
      {t("cowReports.avgScore")}: {Number(scan.avg_score).toFixed(2)}
    </div>
  )}

  <div style={styles.imageGrid}>
    {["side", "neck", "back", "legs", "under"].map((part) => {
      const filename = scan[part];
      if (!filename) return null;

      return (
        <div
          key={part}
          style={styles.imageBox}
          onClick={() => handleOpenImagePreview(filename, part)}
        >
          <img
            src={getUploadedFileUrl(filename)}
            alt={part}
            style={styles.image}
          />
          <div style={styles.imageLabel}>{part}</div>
        </div>
      );
    })}
  </div>

  <div style={styles.actionsRow}>
    <button
      style={styles.pdfBtn}
      onClick={() => handleOpenAppReport(scan)}
      disabled={openingScanId === scan._id}
    >
      {openingScanId === scan._id ? t("common.loading") : t("cowDetails.viewReport")}
    </button>

    <button
      style={styles.deleteBtn}
      onClick={() => handleDeleteAppReport(scan._id)}
    >
      {t("common.delete")}
    </button>
  </div>
</div>
            </div>
          );
        })}
        {sortedScans.length > 3 && (
          <button
            type="button"
            style={styles.viewAllBtn}
            onClick={() => setShowAllAppReports((v) => !v)}
          >
            {showAllAppReports ? t("common.showLess") : t("common.viewAll")}
          </button>
        )}
      </div>
    </div>
      {previewImage ? (
        <div style={styles.previewOverlay} onClick={() => setPreviewImage(null)}>
          <div style={styles.previewCard} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              style={styles.previewClose}
              onClick={() => setPreviewImage(null)}
            >
              ×
            </button>
            <div style={styles.previewLabel}>{previewImage.label}</div>
            <img
              src={previewImage.src}
              alt={previewImage.label}
              style={styles.previewImg}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}

const styles = {
  page: { padding: "16px", background: "var(--background)", minHeight: "100vh", color: "var(--text)", fontFamily: "Georgia, 'Times New Roman', serif" },
  header: { background: "linear-gradient(135deg, #218a4d 0%, #39b86b 100%)", color: "white", borderRadius: "24px", padding: "16px", marginBottom: "14px", display: "flex", gap: "12px", alignItems: "center" },
  backBtn: { width: "40px", height: "40px", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.14)", color: "white", fontSize: "24px", cursor: "pointer" },
  eyebrow: { fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "700", opacity: 0.85 },
  title: { margin: "6px 0", fontSize: "26px" },
  sub: { margin: 0, fontSize: "14px", color: "rgba(255,255,255,0.9)" },
  card: { background: "var(--card)", borderRadius: "20px", padding: "16px", boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)", border: "1px solid var(--app-border)", marginBottom: "12px" },
  sectionTitle: { fontSize: "16px", fontWeight: "700", marginBottom: "10px", color: "var(--text)" },
  link: { display: "inline-block", padding: "10px 14px", borderRadius: "12px", background: "linear-gradient(135deg, #219653 0%, #34b566 100%)", color: "white", textDecoration: "none", fontWeight: "700" },
  muted: { color: "var(--text-secondary)", fontStyle: "italic" },
  errorText: { color: "#b91c1c", fontWeight: "600", marginBottom: "10px" },
  scanRow: { marginBottom: "10px" },
  badge: { padding: "6px 10px", borderRadius: "10px", background: "var(--card)", border: "1px solid var(--app-border)", fontSize: "12px" },
  severity: { padding: "6px 10px", borderRadius: "10px", background: "#fef3c7", color: "#92400e", fontWeight: "700", fontSize: "12px" },
  percent: { padding: "6px 10px", borderRadius: "10px", background: "#e0f2fe", color: "#075985", fontWeight: "700", fontSize: "12px" },
  avg: { padding: "6px 10px", borderRadius: "10px", background: "#f3f4f6", color: "var(--text)", fontWeight: "700", fontSize: "12px" },
  pdfRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" },
  rowActions: { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" },
  pdfBtn: { padding: "8px 12px", borderRadius: "10px", background: "linear-gradient(135deg, #219653 0%, #34b566 100%)", color: "white", border: "none", textDecoration: "none", fontWeight: "700", fontSize: "12px", cursor: "pointer" },
  docRow: { display: "grid", gridTemplateColumns: "1fr auto", gap: "12px", alignItems: "center", padding: "10px 12px", borderRadius: "12px", background: "#f0fdf4", border: "1px solid #d9f6e3", marginBottom: "8px" },
  docInfo: { minWidth: 0 },
  docIndex: { display: "none" },
  pdfName: { fontSize: "14px", fontWeight: "700", color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" },
  docBtn: {
    padding: "6px 12px",
    borderRadius: "9px",
    background: "linear-gradient(135deg, #1ea85d 0%, #16884b 100%)",
    color: "white",
    textDecoration: "none",
    fontWeight: "800",
    fontSize: "12px",
    justifySelf: "end",
    minWidth: "100px",
    textAlign: "center",
    border: "1px solid #0f7a34",
    boxShadow: "0 8px 18px rgba(21,128,61,0.18)",
  },
  deleteBtn: {
    padding: "8px 12px",
    borderRadius: "10px",
    background: "#fef2f2",
    color: "#b91c1c",
    border: "1px solid #fecaca",
    fontWeight: "700",
    fontSize: "12px",
    cursor: "pointer",
  },
  viewAllBtn: {
    marginTop: "8px",
    padding: "10px 12px",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    background: "var(--background)",
    color: "var(--text)",
    fontWeight: "700",
    cursor: "pointer",
  },
  scanCard: {
  borderRadius: "18px",
  padding: "14px",
  marginBottom: "0",
  background: "#f0fdf4",
  border: "1px solid #d9f6e3",
  boxShadow: "0 10px 24px rgba(16,185,129,0.08)",
},

scanHeader: {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  marginBottom: "8px",
},

imageGrid: {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))",
  gap: "10px",
  marginTop: "10px",
},

imageBox: {
  borderRadius: "12px",
  overflow: "hidden",
  background: "white",
  border: "1px solid #d1fae5",
  cursor: "pointer",
  transition: "transform 0.2s, box-shadow 0.2s",
},

image: {
  width: "100%",
  height: "90px",
  objectFit: "cover",
},

imageLabel: {
  fontSize: "11px",
  fontWeight: "700",
  textAlign: "center",
  padding: "4px",
  textTransform: "capitalize",
},

actionsRow: {
  display: "flex",
  justifyContent: "space-between",
  marginTop: "12px",
},
  previewOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, 0.82)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 1500,
    backdropFilter: "blur(4px)",
  },
  previewCard: {
    position: "relative",
    width: "min(100%, 1100px)",
    maxHeight: "90vh",
    background: "#08130d",
    borderRadius: "24px",
    padding: "18px",
    border: "1px solid rgba(255,255,255,0.12)",
    boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  previewClose: {
    position: "absolute",
    top: "12px",
    right: "12px",
    width: "40px",
    height: "40px",
    borderRadius: "999px",
    border: "1px solid rgba(255,255,255,0.18)",
    background: "rgba(255,255,255,0.08)",
    color: "white",
    fontSize: "28px",
    lineHeight: 1,
    cursor: "pointer",
  },
  previewLabel: {
    color: "rgba(255,255,255,0.9)",
    fontSize: "14px",
    fontWeight: "700",
    textTransform: "capitalize",
    paddingRight: "44px",
  },
  previewImg: {
    width: "100%",
    maxHeight: "calc(90vh - 90px)",
    objectFit: "contain",
    borderRadius: "18px",
    background: "#000000",
  },
  thumbRow: { display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "10px" },
  thumbActions: { display: "flex", justifyContent: "flex-end", marginTop: "10px" },
  thumb: { width: "110px", background: "var(--card)", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--app-border)" },
  thumbImg: { width: "100%", height: "80px", objectFit: "cover" },
  thumbLabel: { padding: "6px 8px", fontSize: "12px", fontWeight: "700", textTransform: "capitalize" },
};
