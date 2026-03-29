import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCow, getCowScans } from "../services/api";
import { useLanguage } from "../context/useLanguage";
import { apiBase } from "../utils/api";
import { getUploadedFileUrl } from "../utils/image";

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

const openReportViewer = (navigate, url, title) => {
  navigate(
    `/report-viewer?url=${encodeURIComponent(url)}&title=${encodeURIComponent(
      title || "Report.pdf",
    )}`,
  );
};

export default function CowReports() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, translateCowName } = useLanguage();

  const [cow, setCow] = useState(null);
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAllDoctorReports, setShowAllDoctorReports] = useState(false);
  const [showAllAppReports, setShowAllAppReports] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [openingScanId, setOpeningScanId] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  const getDoctorReportMeta = (file) => {
    const meta = Array.isArray(cow?.doctorReportMeta)
      ? cow.doctorReportMeta.find((item) => item.url === file)
      : null;

    return {
      url: file,
      name: meta?.name || getDisplayFileName(file),
    };
  };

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
      setError(t("cowDetails.fetchFailed", "Failed to load reports"));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDoctorReport = async (file) => {
    const confirmed = window.confirm(
      t("cowDetails.confirmDeleteReport", "Delete this report?"),
    );
    if (!confirmed) return;

    setActionError(null);
    try {
      let res = await fetch(
        `${apiBase}/cow/${id}/report?filename=${encodeURIComponent(file)}`,
        { method: "DELETE" },
      );

      if (!res.ok) {
        res = await fetch(`${apiBase}/cow/${id}/report/delete`, {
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
        healthReportName: data.healthReportName || "",
        doctorReports: Array.isArray(data.doctorReports) ? data.doctorReports : [],
        doctorReportMeta: Array.isArray(data.doctorReportMeta) ? data.doctorReportMeta : [],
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
      let res = await fetch(`${apiBase}/scan/${scanId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        res = await fetch(`${apiBase}/scan/${scanId}/delete`, {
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

  const handleOpenAppReport = async (scan) => {
    setActionError(null);
    setOpeningScanId(scan._id);

    try {
      const res = await fetch(
        `${apiBase}/scan/${scan._id}/report/regenerate`,
        { method: "POST" },
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || data.error || "Could not open report");
      }

      const data = await res.json();
      const reportFile = data.reportFile || scan.reportFile;
      if (!reportFile) {
        throw new Error("No report file available");
      }

      setScans((prev) =>
        prev.map((item) =>
          item._id === scan._id ? { ...item, reportFile } : item,
        ),
      );

      openReportViewer(
        navigate,
        getUploadedFileUrl(reportFile),
        `${displayName} report.pdf`,
      );
    } catch (err) {
      console.error(err);
      setActionError(err.message || "Could not open report");
    } finally {
      setOpeningScanId(null);
    }
  };

  if (loading) return <div style={styles.page}>{t("cowDetails.loading", "Loading...")}</div>;
  if (error) return <div style={styles.page}>{error}</div>;
  if (!cow) return <div style={styles.page}>{t("cowDetails.fetchFailed", "No cow found")}</div>;

  const displayName = translateCowName(cow.cowName);
  const doctorReports = (() => {
    const arr = Array.isArray(cow.doctorReports) ? [...cow.doctorReports] : [];
    if (cow.healthReport && !arr.includes(cow.healthReport)) arr.unshift(cow.healthReport);
    return arr;
  })();
  const sortedScans = [...scans].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const visibleDoctorReports = showAllDoctorReports ? doctorReports : doctorReports.slice(0, 3);
  const visibleScans = showAllAppReports ? sortedScans : sortedScans.slice(0, 3);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>{"<-"} </button>
        <div>
          <div style={styles.eyebrow}>{t("cowDetails.reports", "Reports")}</div>
          <h2 style={styles.title}>{displayName}</h2>
          <p style={styles.sub}>{t("cowDetails.reportPageSub", "View doctor and AI-generated reports")}</p>
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.sectionTitle}>{t("cowDetails.doctorReport", "Reports examined by doctor")}</div>
        {actionError ? <div style={styles.errorText}>{actionError}</div> : null}
        {doctorReports.length === 0 ? (
          <div style={styles.muted}>{t("cowDetails.noDoctorReport", "No doctor report uploaded")}</div>
        ) : (
          <>
            {visibleDoctorReports.map((file, idx) => (
              <div key={file} style={styles.docRow}>
                <div style={styles.docInfo}>
                  <div style={styles.docIndex}>#{idx + 1}</div>
                  <div style={styles.pdfName} title={file}>
                    {getDoctorReportMeta(file).name}
                  </div>
                </div>
                <div style={styles.rowActions}>
                  <a
                    href="#"
                    style={styles.docBtn}
                    onClick={(e) => {
                      e.preventDefault();
                        openReportViewer(
                          navigate,
                          getUploadedFileUrl(file),
                          getDoctorReportMeta(file).name,
                        );
                    }}
                  >
                    {t("cowDetails.viewReport")}
                  </a>
                  <button
                    type="button"
                    style={styles.deleteBtn}
                    onClick={() => handleDeleteDoctorReport(file)}
                  >
                    {t("common.delete", "Delete")}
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
                {showAllDoctorReports ? t("common.showLess", "Show less") : t("common.viewAll", "View all")}
              </button>
            )}
          </>
        )}
      </div>

      <div style={styles.card}>
        <div style={styles.sectionTitle}>{t("cowDetails.aiReports", "Reports generated by app")}</div>
        {actionError ? <div style={styles.errorText}>{actionError}</div> : null}
        {sortedScans.length === 0 && (
          <div style={styles.muted}>{t("cowDetails.noScans", "No scans yet")}</div>
        )}

        {visibleScans.map((scan) => {
          const created = new Date(scan.createdAt);
          const prettyDate = created.toLocaleString();

          return (
            <div key={scan._id} style={styles.scanRow}>
              <div style={styles.scanCard}>
                <div style={styles.scanHeader}>
                  <div style={styles.badge}>{prettyDate}</div>
                  <div style={styles.severity}>
                    {scan.severity || t("cowDetails.unknownSeverity", "Unknown")}
                  </div>
                  <div style={styles.percent}>
                    {t("cowDetails.lsdPercent", "LSD Risk")} {Number(scan.lsd_percent || 0).toFixed(1)}%
                  </div>
                </div>

                {scan.avg_score !== undefined && (
                  <div style={styles.avg}>
                    {t("cowDetails.avgScore", "Avg score")}: {Number(scan.avg_score).toFixed(2)}
                  </div>
                )}

                <div style={styles.imageGrid}>
                  {["side", "neck", "back", "legs", "under"].map((part) => {
                    const imageUrl = getUploadedFileUrl(scan[part]);
                    if (!imageUrl) return null;

                    return (
                      <div key={part} style={styles.imageBox}>
                        <img
                          src={imageUrl}
                          alt={part}
                          style={styles.image}
                          onClick={() => setPreviewImage(imageUrl)}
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
                    {openingScanId === scan._id ? "Loading..." : "View Report"}
                  </button>

                  <button
                    style={styles.deleteBtn}
                    onClick={() => handleDeleteAppReport(scan._id)}
                  >
                    Delete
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
            {showAllAppReports ? t("common.showLess", "Show less") : t("common.viewAll", "View all")}
          </button>
        )}
      </div>

      {previewImage ? (
        <div style={styles.previewOverlay} onClick={() => setPreviewImage("")}>
          <img
            src={previewImage}
            alt="Scan preview"
            style={styles.previewImage}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}
    </div>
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
  muted: { color: "var(--text-secondary)", fontStyle: "italic" },
  errorText: { color: "#b91c1c", fontWeight: "600", marginBottom: "10px" },
  scanRow: { border: "1px solid #d9f6e3", borderRadius: "16px", padding: "12px", marginBottom: "10px", background: "#f0fdf4" },
  badge: { padding: "6px 10px", borderRadius: "10px", background: "var(--card)", border: "1px solid var(--app-border)", fontSize: "12px" },
  severity: { padding: "6px 10px", borderRadius: "10px", background: "#fef3c7", color: "#92400e", fontWeight: "700", fontSize: "12px" },
  percent: { padding: "6px 10px", borderRadius: "10px", background: "#e0f2fe", color: "#075985", fontWeight: "700", fontSize: "12px" },
  avg: { padding: "6px 10px", borderRadius: "10px", background: "#f3f4f6", color: "var(--text)", fontWeight: "700", fontSize: "12px", marginTop: "8px", width: "fit-content" },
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
    marginBottom: "2px",
    background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
    border: "1px solid #a7f3d0",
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
    transition: "transform 0.2s",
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
    background: "rgba(0,0,0,0.82)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 1000,
  },
  previewImage: {
    maxWidth: "min(92vw, 1100px)",
    maxHeight: "90vh",
    borderRadius: "14px",
    boxShadow: "0 20px 40px rgba(0,0,0,0.35)",
    objectFit: "contain",
    background: "#111",
  },
};
