import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function ReportViewer() {
  const location = useLocation();
  const navigate = useNavigate();

  const { reportUrl, title, isPdf, viewerUrl } = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const reportUrl = params.get("url") || "";
    const title = params.get("title") || "Report Viewer";
    const isPdf = /\.pdf($|\?)/i.test(reportUrl);
    const viewerUrl = isPdf
      ? `https://docs.google.com/gview?embedded=1&url=${encodeURIComponent(reportUrl)}`
      : reportUrl;

    return { reportUrl, title, isPdf, viewerUrl };
  }, [location.search]);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>
          {"<-"}
        </button>
        <div style={styles.headerText}>
          <div style={styles.eyebrow}>Report Viewer</div>
          <h2 style={styles.title}>{title}</h2>
        </div>
        {reportUrl ? (
          <a href={reportUrl} target="_blank" rel="noreferrer" style={styles.openBtn}>
            Open Original
          </a>
        ) : null}
      </div>

      <div style={styles.viewerCard}>
        {!reportUrl ? (
          <div style={styles.empty}>No report available</div>
        ) : isPdf ? (
          <iframe title={title} src={viewerUrl} style={styles.viewer} />
        ) : (
          <img src={viewerUrl} alt={title} style={styles.image} />
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "var(--background)",
    padding: "16px",
    color: "var(--text)",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "linear-gradient(135deg, #218a4d 0%, #39b86b 100%)",
    borderRadius: "24px",
    padding: "16px",
    color: "white",
    marginBottom: "14px",
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  eyebrow: {
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontWeight: "700",
    opacity: 0.85,
  },
  title: {
    margin: "6px 0 0",
    fontSize: "24px",
    lineHeight: 1.2,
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
  },
  openBtn: {
    padding: "10px 14px",
    borderRadius: "14px",
    background: "rgba(255,255,255,0.14)",
    border: "1px solid rgba(255,255,255,0.2)",
    color: "white",
    textDecoration: "none",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },
  viewerCard: {
    background: "var(--card)",
    borderRadius: "22px",
    border: "1px solid var(--app-border)",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
    overflow: "hidden",
    minHeight: "calc(100vh - 140px)",
  },
  viewer: {
    width: "100%",
    minHeight: "calc(100vh - 140px)",
    border: "none",
    background: "white",
  },
  image: {
    display: "block",
    width: "100%",
    height: "auto",
    background: "white",
  },
  empty: {
    padding: "24px",
    color: "var(--text-secondary)",
    textAlign: "center",
  },
};
