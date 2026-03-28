import { useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiBase } from "../utils/api";

export default function ReportViewer() {
  const location = useLocation();
  const navigate = useNavigate();

  const { reportUrl, title, isPdf, fileLabel, viewerUrl } = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const reportUrl = params.get("url") || "";
    const title = params.get("title") || "Report Viewer";
    const normalizedTitle = decodeURIComponent(title);
    const isPdf =
      /\.pdf($|\?)/i.test(reportUrl) ||
      /\.pdf($|\?)/i.test(normalizedTitle) ||
      reportUrl.includes("/raw/upload/");

    let displayTitle = normalizedTitle;
    if (
      !displayTitle ||
      displayTitle === "Report Viewer" ||
      /^[a-z0-9_-]{16,}$/i.test(displayTitle)
    ) {
      try {
        const url = new URL(reportUrl);
        const lastSegment = decodeURIComponent(url.pathname.split("/").pop() || "");
        displayTitle = lastSegment || "Report";
      } catch (_err) {
        displayTitle = normalizedTitle || "Report";
      }
    }

    const viewerUrl = isPdf
      ? `${apiBase}/cow/report/view?url=${encodeURIComponent(reportUrl)}&name=${encodeURIComponent(displayTitle)}`
      : reportUrl;

    return {
      reportUrl,
      title: displayTitle,
      isPdf,
      fileLabel: isPdf ? "PDF report" : "Image report",
      viewerUrl,
    };
  }, [location.search]);

  useEffect(() => {
    if (viewerUrl && isPdf) {
      window.location.replace(viewerUrl);
    }
  }, [viewerUrl, isPdf]);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>
          {"<-"}
        </button>
        <div style={styles.headerText}>
          <div style={styles.eyebrow}>Report Viewer</div>
          <h2 style={styles.title}>{title}</h2>
          <div style={styles.fileType}>{fileLabel}</div>
        </div>
        {viewerUrl ? (
          <a href={viewerUrl} style={styles.openBtn}>
            Open report
          </a>
        ) : null}
      </div>

      <div style={styles.viewerCard}>
        {!reportUrl ? (
          <div style={styles.empty}>No report available</div>
        ) : isPdf ? (
          <div style={styles.redirectCard}>
            <div style={styles.redirectTitle}>Opening report...</div>
            <div style={styles.helperText}>
              The PDF is being opened directly in this tab for proper viewing.
            </div>
          </div>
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
    fontSize: "20px",
    lineHeight: 1.2,
    wordBreak: "break-word",
  },
  fileType: {
    marginTop: "6px",
    fontSize: "12px",
    color: "rgba(255,255,255,0.88)",
    fontWeight: "700",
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
    display: "flex",
    flexDirection: "column",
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
  helperText: {
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.5,
  },
  redirectCard: {
    minHeight: "240px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    padding: "24px",
    textAlign: "center",
    background: "var(--surface-soft)",
  },
  redirectTitle: {
    fontSize: "20px",
    fontWeight: "700",
    color: "var(--text)",
  },
};
