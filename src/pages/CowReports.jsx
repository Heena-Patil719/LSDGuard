import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCow, getCowScans } from "../services/api";
import { useLanguage } from "../context/useLanguage";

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

  const fileBase =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_FILE_BASE) ||
    "http://localhost:5000";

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

  const handleOpenAppReport = async (scan) => {
    setActionError(null);
    setOpeningScanId(scan._id);

    try {
      const res = await fetch(
        `http://localhost:5000/api/scan/${scan._id}/report/regenerate`,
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

      window.open(
        `${fileBase}/uploads/${encodeURIComponent(reportFile)}`,
        "_blank",
        "noopener,noreferrer",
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
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const visibleDoctorReports = showAllDoctorReports ? doctorReports : doctorReports.slice(0, 3);
  const visibleScans = showAllAppReports ? sortedScans : sortedScans.slice(0, 3);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>←</button>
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
                <div style={styles.pdfName} title={file}>{file}</div>
              </div>
              <div style={styles.rowActions}>
                <a
                  href={`${fileBase}/uploads/${encodeURIComponent(file)}`}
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
          const fileName = scan.reportFile
            ? scan.reportFile
            : `scan-report-${created.toISOString().replace(/[:.]/g, "-")}.pdf`;
          return (
            <div key={scan._id} style={styles.scanRow}>
              <div style={styles.scanMeta}>
                <div style={styles.badge}>{prettyDate}</div>
                <div style={styles.severity}>{scan.severity || t("cowDetails.unknownSeverity", "Unknown")}</div>
                <div style={styles.percent}>
                  {t("cowDetails.lsdPercent", "LSD Risk")} {Number(scan.lsd_percent || 0).toFixed(1)}%
                </div>
                {scan.avg_score !== undefined && (
                  <div style={styles.avg}>{t("cowDetails.avgScore", "Avg score")}: {Number(scan.avg_score).toFixed(2)}</div>
                )}
              </div>

              {scan.reportFile ? (
                <div style={styles.pdfRow}>
                  <div style={styles.pdfName}>{fileName}</div>
                  <div style={styles.rowActions}>
                    <button
                      type="button"
                      style={styles.pdfBtn}
                      onClick={() => handleOpenAppReport(scan)}
                      disabled={openingScanId === scan._id}
                    >
                      {openingScanId === scan._id
                        ? t("common.loading", "Loading...")
                        : t("cowDetails.viewReport")}
                    </button>
                    <button
                      type="button"
                      style={styles.deleteBtn}
                      onClick={() => handleDeleteAppReport(scan._id)}
                    >
                      {t("common.delete", "Delete")}
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div style={styles.muted}>{t("cowDetails.noPdfFound", "PDF not available yet")}</div>
                  <div style={styles.thumbRow}>
                    {["side", "neck", "back", "legs", "under"].map((part) => {
                      const filename = scan[part];
                      if (!filename) return null;
                      return (
                        <div key={part} style={styles.thumb}>
                          <img
                            src={`${fileBase}/uploads/${encodeURIComponent(filename)}`}
                            alt={part}
                            style={styles.thumbImg}
                          />
                          <div style={styles.thumbLabel}>{part}</div>
                        </div>
                      );
                    })}
                  </div>
                  <div style={styles.thumbActions}>
                    <button
                      type="button"
                      style={styles.pdfBtn}
                      onClick={() => handleOpenAppReport(scan)}
                      disabled={openingScanId === scan._id}
                    >
                      {openingScanId === scan._id
                        ? t("common.loading", "Loading...")
                        : t("cowDetails.viewReport")}
                    </button>
                    <button
                      type="button"
                      style={styles.deleteBtn}
                      onClick={() => handleDeleteAppReport(scan._id)}
                    >
                      {t("common.delete", "Delete")}
                    </button>
                  </div>
                </div>
              )}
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
  link: { display: "inline-block", padding: "10px 14px", borderRadius: "12px", background: "linear-gradient(135deg, #219653 0%, #34b566 100%)", color: "white", textDecoration: "none", fontWeight: "700" },
  muted: { color: "var(--text-secondary)", fontStyle: "italic" },
  errorText: { color: "#b91c1c", fontWeight: "600", marginBottom: "10px" },
  scanRow: { border: "1px solid #d9f6e3", borderRadius: "16px", padding: "12px", marginBottom: "10px", background: "#f0fdf4" },
  scanMeta: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "10px" },
  badge: { padding: "6px 10px", borderRadius: "10px", background: "var(--card)", border: "1px solid var(--app-border)", fontSize: "12px" },
  severity: { padding: "6px 10px", borderRadius: "10px", background: "#fef3c7", color: "#92400e", fontWeight: "700", fontSize: "12px" },
  percent: { padding: "6px 10px", borderRadius: "10px", background: "#e0f2fe", color: "#075985", fontWeight: "700", fontSize: "12px" },
  avg: { padding: "6px 10px", borderRadius: "10px", background: "#f3f4f6", color: "var(--text)", fontWeight: "700", fontSize: "12px" },
  pdfRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" },
  rowActions: { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" },
  pdfName: { fontSize: "13px", fontWeight: "700", color: "var(--text)" },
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
  thumbRow: { display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "10px" },
  thumbActions: { display: "flex", justifyContent: "flex-end", marginTop: "10px" },
  thumb: { width: "110px", background: "var(--card)", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--app-border)" },
  thumbImg: { width: "100%", height: "80px", objectFit: "cover" },
  thumbLabel: { padding: "6px 8px", fontSize: "12px", fontWeight: "700", textTransform: "capitalize" },
};
