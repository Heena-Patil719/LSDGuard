import { useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const severityPalette = {
  None: { accent: "#22c55e", label: "Low" },
  Mild: { accent: "#eab308", label: "Medium" },
  Moderate: { accent: "#f97316", label: "Moderate" },
  Severe: { accent: "#ef4444", label: "High" },
};

const buildDetectedSigns = (severity) => {
  if (severity === "Severe") {
    return [
      "Multiple skin lesions likely visible",
      "Urgent isolation recommended",
    ];
  }
  if (severity === "Moderate") {
    return [
      "Elevated body temperature reported",
      "Significant milk production drop",
    ];
  }
  if (severity === "Mild") {
    return [
      "Early skin changes may be present",
      "Continue monitoring for fever or nodules",
    ];
  }
  return [
    "No obvious lumpy skin disease pattern detected",
    "Keep observing the cow over the next few days",
  ];
};

export default function ScanResult() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cowId } = useParams();
  const reportRef = useRef(null);

  const state = location.state || {};

  const lsd_percent = state.lsd_percent;
  const severity = state.severity;
  const previewImage = state.preview;
  const reportDate = state.reportDate || new Date().toLocaleDateString();
  const village = state.village || "Unknown";

  const handleDownloadPDF = async () => {
    const element = reportRef.current;
    if (!element) return;

    const [html2canvasModule, jsPDFModule] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);

    const html2canvas = html2canvasModule.default;
    const { jsPDF } = jsPDFModule;

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#f7f8fb",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "px",
      format: [canvas.width / 2, canvas.height / 2],
    });

    pdf.addImage(imgData, "PNG", 0, 0, canvas.width / 2, canvas.height / 2);
    pdf.save(`animal-report-${cowId || "scan"}.pdf`);
  };

  // If no ML data at all, show fallback
  if (lsd_percent === undefined || lsd_percent === null) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <h2 style={styles.title}>Scan Result</h2>
          <p style={styles.emptyText}>
            No scan result found. Please upload and scan again.
          </p>
          <button
            style={styles.primaryButton}
            onClick={() => navigate(`/scan/${cowId}`)}
          >
            Back to Scan
          </button>
        </div>
      </div>
    );
  }

  const palette = severityPalette[severity] || severityPalette.None;
  const riskPercent = Math.round(Number(lsd_percent) || 0);
  const detectedSigns = buildDetectedSigns(severity);

  return (
    <div style={styles.page}>
      {/* ── Everything inside this ref gets captured as PDF ── */}
      <div ref={reportRef}>
        <div style={styles.card}>
          <div style={styles.reportTitle}>Animal Report</div>

          <div style={styles.metaGrid}>
            <div style={styles.metaBox}>
              <span style={styles.metaLabel}>Date</span>
              <strong style={styles.metaValue}>{reportDate}</strong>
            </div>
            <div style={styles.metaBox}>
              <span style={styles.metaLabel}>Village</span>
              <strong style={styles.metaValue}>{village}</strong>
            </div>
          </div>

          {/* Cow image — only shown if blob URL exists, hides on error */}
          {previewImage && (
            <div style={styles.imagePanel}>
              <img
                src={previewImage}
                alt="Scanned cow"
                style={styles.image}
                onError={(e) => {
                  e.currentTarget.parentElement.style.display = "none";
                }}
              />
            </div>
          )}

          <div style={styles.riskPanel}>
            <div
              style={{
                ...styles.riskOrb,
                background: `radial-gradient(circle at 30% 30%, #fde68a, ${palette.accent})`,
              }}
            />
            <div style={{ color: palette.accent, fontWeight: 800, fontSize: 18 }}>
              LSD Risk: {riskPercent}%
            </div>
            <div style={{ color: palette.accent, fontSize: 13 }}>
              ({palette.label})
            </div>
          </div>

          <div style={styles.infoTable}>
            <div style={styles.infoRow}>
              <span style={styles.infoKey}>Stage</span>
              <span style={styles.infoValue}>
                {riskPercent >= 60 ? "Advanced" : riskPercent >= 30 ? "Early" : "Low"}
              </span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoKey}>Severity</span>
              <span style={styles.infoValue}>{severity}</span>
            </div>
          </div>

          <div style={styles.signSection}>
            <div style={styles.signTitle}>Detected Signs</div>
            {detectedSigns.map((sign) => (
              <div key={sign} style={styles.signItem}>
                <span style={styles.check}>✓</span>
                <span>{sign}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.actionsCard}>
          <div style={styles.actionsTitle}>Immediate Actions</div>
          <div style={styles.actionPoint}>Call veterinarian within 12 hours</div>
          <div style={styles.actionPoint}>
            Isolate the animal immediately from healthy cattle
          </div>
          <div style={styles.actionPoint}>
            Apply insect repellent spray to prevent fly transmission
          </div>
          <div style={styles.actionPoint}>
            Provide clean, fresh water and soft, palatable feed
          </div>
          <div style={styles.actionsNote}>
            Immediate care can prevent spread and save this animal.
          </div>
        </div>
      </div>
      {/* ── PDF capture ends here ── */}

      <div style={styles.footerRow}>
        <button style={styles.secondaryButton} onClick={handleDownloadPDF}>
          Download PDF
        </button>
        <button
          style={styles.primaryButton}
          onClick={() => navigate(`/cow/${cowId}`)}
        >
          View Cow
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #f7f8fb 0%, #eef2f7 100%)",
    padding: "16px",
    color: "#0f172a",
    fontFamily: "sans-serif",
    maxWidth: "420px",
    margin: "0 auto",
  },
  card: {
    background: "#ffffff",
    borderRadius: "18px",
    padding: "16px",
    boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
    marginBottom: "14px",
  },
  title: {
    marginTop: 0,
    marginBottom: "12px",
  },
  reportTitle: {
    fontWeight: 800,
    fontSize: "20px",
    marginBottom: "14px",
  },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginBottom: "14px",
  },
  metaBox: {
    background: "#f3f4f6",
    borderRadius: "12px",
    padding: "12px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  metaLabel: {
    fontSize: "12px",
    color: "#64748b",
  },
  metaValue: {
    fontSize: "14px",
    textTransform: "capitalize",
  },
  imagePanel: {
    marginBottom: "14px",
    borderRadius: "16px",
    overflow: "hidden",
    height: "170px",
    background: "#e5e7eb",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  riskPanel: {
    background: "linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)",
    borderRadius: "16px",
    padding: "18px 16px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginBottom: "16px",
  },
  riskOrb: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    marginBottom: "10px",
    boxShadow: "0 8px 18px rgba(234, 179, 8, 0.35)",
  },
  infoTable: {
    borderTop: "1px solid #e5e7eb",
    borderBottom: "1px solid #e5e7eb",
    padding: "8px 0",
    marginBottom: "14px",
  },
  infoRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "10px 0",
    fontSize: "14px",
  },
  infoKey: {
    color: "#64748b",
  },
  infoValue: {
    fontWeight: 600,
  },
  signSection: {
    fontSize: "14px",
  },
  signTitle: {
    fontWeight: 700,
    marginBottom: "10px",
  },
  signItem: {
    display: "flex",
    gap: "8px",
    marginBottom: "8px",
    alignItems: "flex-start",
  },
  check: {
    color: "#22c55e",
    fontWeight: 700,
  },
  actionsCard: {
    background: "#fff7ed",
    border: "1px solid #fbbf24",
    borderRadius: "18px",
    padding: "16px",
    marginBottom: "14px",
  },
  actionsTitle: {
    fontWeight: 800,
    marginBottom: "10px",
  },
  actionPoint: {
    fontSize: "14px",
    marginBottom: "8px",
    lineHeight: 1.5,
  },
  actionsNote: {
    marginTop: "10px",
    fontSize: "12px",
    color: "#92400e",
  },
  footerRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },
  secondaryButton: {
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#0f172a",
    padding: "14px 12px",
    borderRadius: "14px",
    fontWeight: 700,
    cursor: "pointer",
  },
  primaryButton: {
    border: "none",
    background: "#22c55e",
    color: "#ffffff",
    padding: "14px 12px",
    borderRadius: "14px",
    fontWeight: 700,
    cursor: "pointer",
  },
  emptyText: {
    color: "#64748b",
    marginBottom: "16px",
  },
};
