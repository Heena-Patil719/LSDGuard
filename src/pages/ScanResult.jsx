import { useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
 
const severityPalette = {
  None: { accent: "#22c55e", labelKey: "scanResult.none" },
  Mild: { accent: "#eab308", labelKey: "scanResult.mild" },
  Moderate: { accent: "#f97316", labelKey: "scanResult.severityModerate" },
  Severe: { accent: "#ef4444", labelKey: "scanResult.severe" },
};
 
const buildDetectedSigns = (severity, t) => {
  if (severity === "Severe") {
    return [
      t("scanResult.signSevere1"),
      t("scanResult.signSevere2"),
    ];
  }
  if (severity === "Moderate") {
    return [
      t("scanResult.signModerate1"),
      t("scanResult.signModerate2"),
    ];
  }
  if (severity === "Mild") {
    return [
      t("scanResult.signMild1"),
      t("scanResult.signMild2"),
    ];
  }
  return [
    t("scanResult.signLow1"),
    t("scanResult.signLow2"),
  ];
};
 
// Minimal vetted directory for quick reference (can be swapped for backend/API later)
const vets = [
  {
    name: "Dr. Meera Kulkarni",
    clinic: "Green Pastures Veterinary Clinic",
    phone: "+91 98765 43210",
    city: "Pune",
    district: "Pune",
    state: "Maharashtra",
    serviceAreas: ["Hinjewadi", "Wakad", "Baner"],
    rating: 4.8,
    lat: 18.5912,
    lng: 73.7389,
  },
  {
    name: "Dr. Arvind Rao",
    clinic: "Rao Large Animal Care",
    phone: "+91 98222 33445",
    city: "Bengaluru",
    district: "Bengaluru Urban",
    state: "Karnataka",
    serviceAreas: ["Yelahanka", "Hebbal", "Devanahalli"],
    rating: 4.7,
    lat: 13.1007,
    lng: 77.5963,
  },
  {
    name: "Dr. Sushma Reddy",
    clinic: "Lakeside Vet Hospital",
    phone: "+91 98450 11223",
    city: "Hyderabad",
    district: "Hyderabad",
    state: "Telangana",
    serviceAreas: ["Secunderabad", "Kompally", "Medchal"],
    rating: 4.9,
    lat: 17.4399,
    lng: 78.4983,
  },
  {
    name: "Dr. Rohan Patel",
    clinic: "Rural Dairy Vet Services",
    phone: "+91 90990 55667",
    city: "Ahmedabad",
    district: "Ahmedabad",
    state: "Gujarat",
    serviceAreas: ["Sanand", "Bavla", "Changodar"],
    rating: 4.6,
    lat: 22.9936,
    lng: 72.3812,
  },
];
 
const haversineKm = (lat1, lon1, lat2, lon2) => {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};
 
const getNearbyVets = (locationText = "", coords = null) => {
  const loc = (locationText || "").toLowerCase();
 
  // Distance-first if coords available
  if (coords?.lat && coords?.lng) {
    return vets
      .map((vet) => ({
        vet,
        dist:
          vet.lat && vet.lng
            ? haversineKm(coords.lat, coords.lng, vet.lat, vet.lng)
            : Number.POSITIVE_INFINITY,
      }))
      .sort((a, b) => a.dist - b.dist || b.vet.rating - a.vet.rating)
      .slice(0, 3)
      .map((v) => ({ ...v.vet, distanceKm: isFinite(v.dist) ? v.dist : null }));
  }
 
  // Text match fallback
  const scored = vets
    .map((vet) => {
      const haystack = [
        vet.city,
        vet.district,
        vet.state,
        ...(vet.serviceAreas || []),
      ]
        .join(" ")
        .toLowerCase();
      const score = haystack.includes(loc)
        ? 3
        : loc.split(" ").some((w) => w && haystack.includes(w))
          ? 2
          : 0;
      return { vet, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || b.vet.rating - a.vet.rating)
    .map((s) => s.vet);
 
  if (scored.length > 0) return scored.slice(0, 3);
 
  // fallback: same state
  const stateWord = loc.split(" ").pop();
  const stateMatches = vets
    .filter((v) => v.state.toLowerCase().includes(stateWord || ""))
    .sort((a, b) => b.rating - a.rating);
  if (stateMatches.length > 0) return stateMatches.slice(0, 3);
 
  // final fallback: top-rated overall
  return vets.sort((a, b) => b.rating - a.rating).slice(0, 3);
};
 
export default function ScanResult() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { cowId } = useParams();
  const reportRef = useRef(null);
 
  const state = location.state || {};
 
  const lsd_percent = state.lsd_percent;
  const severity = state.severity;
  const previewImage = state.preview;
  const reportDate = state.reportDate || new Date().toLocaleDateString();
  const village = state.village || t("common.unknown");
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const farmerLocation =
    (state.village ||
      state.villageName ||
      storedUser.location ||
      storedUser.village ||
      "").trim();
  const farmerCoords =
    state.coords ||
    storedUser.locationCoords ||
    (storedUser.locationLat && storedUser.locationLng
      ? { lat: storedUser.locationLat, lng: storedUser.locationLng }
      : null);
  const remedies =
    state.remedies && Array.isArray(state.remedies)
      ? state.remedies
      : buildRemedies(severity, state.earlySymptoms);
  const nearbyVets = getNearbyVets(farmerLocation || village, farmerCoords);
 
  const handleDownloadPDF = async () => {
    const element = reportRef.current;
    if (!element) return;

    const [jsPDFModule, html2canvasModule] = await Promise.all([
      import("jspdf"),
      import("html2canvas"),
    ]);

    const { jsPDF } = jsPDFModule;
    const html2canvas = html2canvasModule.default;

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: "a4",
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 36;
    const contentWidth = pageWidth - margin * 2;
    const maxContentHeight = pageHeight - margin * 2;
    const blocks = Array.from(element.querySelectorAll("[data-pdf-block]"));
    const exportTargets = blocks.length > 0 ? blocks : [element];
    let y = margin;
    let hasPage = false;

    const paintPageShell = () => {
      if (hasPage) {
        pdf.addPage();
      }
      hasPage = true;
      pdf.setFillColor(247, 252, 248);
      pdf.roundedRect(
        margin - 10,
        margin - 10,
        contentWidth + 20,
        maxContentHeight + 20,
        18,
        18,
        "F",
      );
      y = margin;
    };

    paintPageShell();

    for (const block of exportTargets) {
      const canvas = await html2canvas(block, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        logging: false,
      });

      const imageData = canvas.toDataURL("image/png");
      const renderedHeight = (canvas.height * contentWidth) / canvas.width;

      if (renderedHeight <= maxContentHeight) {
        if (y + renderedHeight > pageHeight - margin) {
          paintPageShell();
        }
        pdf.addImage(imageData, "PNG", margin, y, contentWidth, renderedHeight);
        y += renderedHeight + 12;
        continue;
      }

      const sliceHeightPx = Math.floor((maxContentHeight * canvas.width) / contentWidth);
      let sourceY = 0;

      while (sourceY < canvas.height) {
        const currentSliceHeight = Math.min(
          sliceHeightPx,
          canvas.height - sourceY,
        );
        const sliceCanvas = document.createElement("canvas");
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = currentSliceHeight;
        const sliceContext = sliceCanvas.getContext("2d");

        if (!sliceContext) break;

        sliceContext.drawImage(
          canvas,
          0,
          sourceY,
          canvas.width,
          currentSliceHeight,
          0,
          0,
          canvas.width,
          currentSliceHeight,
        );

        if (y !== margin) {
          paintPageShell();
        }

        const sliceData = sliceCanvas.toDataURL("image/png");
        const sliceRenderedHeight = (currentSliceHeight * contentWidth) / canvas.width;
        pdf.addImage(
          sliceData,
          "PNG",
          margin,
          y,
          contentWidth,
          sliceRenderedHeight,
        );

        sourceY += currentSliceHeight;
        if (sourceY < canvas.height) {
          paintPageShell();
        } else {
          y += sliceRenderedHeight + 12;
        }
      }
    }

    pdf.save(`animal-report-${cowId || "scan"}.pdf`);
    return;
 
    {
    const [jsPDFModule] = await Promise.all([
      import("jspdf"),
    ]);
 
    const { jsPDF } = jsPDFModule;
 
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: "a4",
    });
 
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 36;
    const contentWidth = pageWidth - margin * 2;
    let y = margin;
 
    const paintPageShell = () => {
      pdf.setFillColor(247, 252, 248);
      pdf.roundedRect(
        margin - 10,
        margin - 10,
        contentWidth + 20,
        pageHeight - margin * 2 + 20,
        18,
        18,
        "F",
      );
    };
 
    const ensureSpace = (neededHeight = 24) => {
      if (y + neededHeight > pageHeight - margin) {
        pdf.addPage();
        y = margin;
        paintPageShell();
      }
    };
 
    const drawTextBlock = (text, x, top, width, options = {}) => {
      const lines = pdf.splitTextToSize(text, width);
      pdf.text(lines, x, top, options);
      return lines.length * 14;
    };
 
    paintPageShell();
 
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(22);
    pdf.setTextColor(15, 23, 42);
    pdf.text("Animal Report", margin, y);
    y += 24;
 
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.setTextColor(71, 85, 105);
    pdf.text("LSDGuard diagnostic summary with signs, remedies, actions, and vet references.", margin, y);
    y += 20;
 
    const metaBoxWidth = (contentWidth - 12) / 2;
    pdf.setFillColor(243, 244, 246);
    pdf.roundedRect(margin, y, metaBoxWidth, 44, 10, 10, "F");
    pdf.roundedRect(margin + metaBoxWidth + 12, y, metaBoxWidth, 44, 10, 10, "F");
    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139);
    pdf.text("Date", margin + 12, y + 14);
    pdf.text("Village", margin + metaBoxWidth + 24, y + 14);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(15, 23, 42);
    pdf.text(reportDate, margin + 12, y + 30);
    pdf.text(village, margin + metaBoxWidth + 24, y + 30);
    y += 60;
 
    if (previewImage) {
      try {
        const imageData = await loadImageAsDataUrl(previewImage);
        ensureSpace(190);
        pdf.addImage(imageData, "JPEG", margin, y, contentWidth, 170);
        y += 184;
      } catch (_) {
        // Ignore image export failure and continue with text sections.
      }
    }
 
    ensureSpace(108);
    pdf.setFillColor(248, 250, 252);
    pdf.roundedRect(margin, y, contentWidth, 92, 16, 16, "F");
    pdf.setFillColor(...hexToRgb(palette.accent));
    pdf.circle(pageWidth / 2, y + 25, 14, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.setTextColor(...hexToRgb(palette.accent));
    pdf.text(`LSD Risk: ${riskPercent}%`, pageWidth / 2, y + 56, { align: "center" });
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.text(`(${palette.label})`, pageWidth / 2, y + 74, { align: "center" });
    y += 112;
 
    ensureSpace(56);
    pdf.setDrawColor(226, 232, 240);
    pdf.line(margin, y, margin + contentWidth, y);
    y += 18;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
    pdf.setTextColor(100, 116, 139);
    pdf.text("Stage", margin, y);
    pdf.text("Severity", margin, y + 24);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(15, 23, 42);
    pdf.text(riskPercent >= 60 ? "Advanced" : riskPercent >= 30 ? "Early" : "Low", margin + contentWidth, y, { align: "right" });
    pdf.text(severity, margin + contentWidth, y + 24, { align: "right" });
    y += 42;
 
    ensureSpace(90);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text("Detected Signs", margin, y);
    y += 18;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
    detectedSigns.forEach((sign) => {
      ensureSpace(22);
      pdf.setTextColor(34, 197, 94);
      pdf.text("✓", margin, y);
      pdf.setTextColor(15, 23, 42);
      const blockHeight = drawTextBlock(sign, margin + 16, y, contentWidth - 16);
      y += Math.max(18, blockHeight);
    });
    y += 8;
 
    if (remedies && remedies.length > 0) {
      ensureSpace(100);
      pdf.setFillColor(240, 253, 244);
      pdf.setDrawColor(134, 239, 172);
      pdf.roundedRect(margin, y, contentWidth, 44, 16, 16, "FD");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(14);
      pdf.setTextColor(22, 101, 52);
      pdf.text("Suggested Remedies (Home Care)", margin + 14, y + 18);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(21, 128, 61);
      pdf.text("Temporary first-aid. Consult a veterinarian for treatment.", margin + 14, y + 33);
      y += 58;
 
      remedies.forEach((item, idx) => {
        const purposeLines = pdf.splitTextToSize(item.purpose, contentWidth - 40);
        const stepsLines = pdf.splitTextToSize(item.steps, contentWidth - 40);
        const evidenceText = item.evidence ? `Source: ${item.evidence}` : "";
        const evidenceLines = evidenceText
          ? pdf.splitTextToSize(evidenceText, contentWidth - 40)
          : [];
        const blockHeight =
          52 +
          purposeLines.length * 14 +
          stepsLines.length * 14 +
          evidenceLines.length * 14 +
          18;
 
        ensureSpace(blockHeight + 6);
        pdf.setFillColor(255, 255, 255);
        pdf.setDrawColor(220, 252, 231);
        pdf.roundedRect(margin + 10, y, contentWidth - 20, blockHeight, 12, 12, "FD");
        pdf.setFillColor(220, 252, 231);
        pdf.roundedRect(margin + 20, y + 10, 42, 16, 8, 8, "F");
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(9);
        pdf.setTextColor(22, 101, 52);
        pdf.text(`Step ${idx + 1}`, margin + 30, y + 21);
        pdf.setFontSize(13);
        pdf.setTextColor(15, 23, 42);
        pdf.text(item.title, margin + 72, y + 22);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10.5);
        pdf.setTextColor(22, 101, 52);
        const purposeHeight = drawTextBlock(item.purpose, margin + 20, y + 40, contentWidth - 40);
        pdf.setTextColor(15, 23, 42);
        const stepsHeight = drawTextBlock(item.steps, margin + 20, y + 40 + purposeHeight + 6, contentWidth - 40);
        if (item.evidence) {
          pdf.setTextColor(21, 128, 61);
          drawTextBlock(`Source: ${item.evidence}`, margin + 20, y + 40 + purposeHeight + stepsHeight + 12, contentWidth - 40);
        }
        y += blockHeight + 10;
      });
      y += 4;
    }
 
    ensureSpace(130);
    pdf.setFillColor(255, 247, 237);
    pdf.setDrawColor(251, 191, 36);
    pdf.roundedRect(margin, y, contentWidth, 118, 16, 16, "FD");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.setTextColor(15, 23, 42);
    pdf.text("Immediate Actions", margin + 14, y + 18);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.text("Call veterinarian within 12 hours", margin + 14, y + 40);
    pdf.text("Isolate the animal immediately from healthy cattle", margin + 14, y + 58);
    pdf.text("Apply insect repellent spray to prevent fly transmission", margin + 14, y + 76);
    pdf.text("Provide clean, fresh water and soft, palatable feed", margin + 14, y + 94);
    pdf.setFontSize(10);
    pdf.setTextColor(146, 64, 14);
    pdf.text("Immediate care can prevent spread and save this animal.", margin + 14, y + 110);
    y += 136;
 
    ensureSpace(80);
    pdf.setFillColor(224, 242, 254);
    pdf.setDrawColor(191, 219, 254);
    pdf.roundedRect(margin, y, contentWidth, 42, 16, 16, "FD");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.setTextColor(15, 23, 42);
    pdf.text("Nearby Veterinary Experts", margin + 14, y + 18);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(29, 78, 216);
    pdf.text("Curated large-animal vets based on your location. Call to confirm availability.", margin + 14, y + 33);
    y += 54;
 
    nearbyVets.forEach((vet) => {
      const areaText = [vet.city, vet.district, vet.state].filter(Boolean).join(" • ");
      const clinicLines = pdf.splitTextToSize(vet.clinic, contentWidth - 28);
      const areaLines = pdf.splitTextToSize(areaText, contentWidth - 28);
      const cardHeight = 40 + clinicLines.length * 14 + areaLines.length * 14 + 16;
 
      ensureSpace(cardHeight + 8);
      pdf.setFillColor(255, 255, 255);
      pdf.setDrawColor(219, 234, 254);
      pdf.roundedRect(margin, y, contentWidth, cardHeight, 12, 12, "FD");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(12);
      pdf.setTextColor(15, 23, 42);
      pdf.text(vet.name, margin + 14, y + 18);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10.5);
      const clinicHeight = drawTextBlock(vet.clinic, margin + 14, y + 35, contentWidth - 28);
      pdf.setTextColor(71, 85, 105);
      const areaHeight = drawTextBlock(areaText, margin + 14, y + 35 + clinicHeight + 4, contentWidth - 28);
      pdf.setTextColor(29, 78, 216);
      pdf.text(vet.phone, margin + 14, y + 35 + clinicHeight + areaHeight + 8);
      y += cardHeight + 10;
    });
 
    pdf.save(`animal-report-${cowId || "scan"}.pdf`);
    }
  };
 
  // If no ML data at all, show fallback
  if (lsd_percent === undefined || lsd_percent === null) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <h2 style={styles.title}>{t("scanResult.title")}</h2>
          <p style={styles.emptyText}>
            {t("scanResult.noResult")}
          </p>
          <button
            style={styles.primaryButton}
            onClick={() => navigate(`/scan/${cowId}`)}
          >
            {t("scanResult.backToScan")}
          </button>
        </div>
      </div>
    );
  }
 
  const palette = severityPalette[severity] || severityPalette.None;
  const riskPercent = Math.round(Number(lsd_percent) || 0);
  const detectedSigns = buildDetectedSigns(severity, t);
 
  return (
    <div style={styles.page}>
      {/* ── Everything inside this ref gets captured as PDF ── */}
      <div ref={reportRef} style={styles.reportWrap}>
        <div style={{ ...styles.card, ...styles.exportBlock }} data-pdf-block>
          <div style={styles.reportTitle}>{t("scanResult.animalReport")}</div>
 
          <div style={styles.metaGrid}>
            <div style={styles.metaBox}>
              <span style={styles.metaLabel}>{t("scanResult.date")}</span>
              <strong style={styles.metaValue}>{reportDate}</strong>
            </div>
            <div style={styles.metaBox}>
              <span style={styles.metaLabel}>{t("common.village")}</span>
              <strong style={styles.metaValue}>{village}</strong>
            </div>
          </div>
 
          {/* Cow image — only shown if blob URL exists, hides on error */}
          {previewImage && (
            <div style={{ ...styles.imagePanel, ...styles.exportBlock }} data-pdf-block>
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
 
          <div style={{ ...styles.riskPanel, ...styles.exportBlock }} data-pdf-block>
            <div
              style={{
                ...styles.riskOrb,
                background: `radial-gradient(circle at 30% 30%, #fde68a, ${palette.accent})`,
              }}
            />
            <div style={{ color: palette.accent, fontWeight: 800, fontSize: 18 }}>
              {t("scanResult.riskLabel")}: {riskPercent}%
            </div>
            <div style={{ color: palette.accent, fontSize: 13 }}>
              ({t(palette.labelKey)})
            </div>
          </div>
 
          <div style={{ ...styles.infoTable, ...styles.exportBlock }} data-pdf-block>
            <div style={styles.infoRow}>
              <span style={styles.infoKey}>{t("scanResult.stage")}</span>
              <span style={styles.infoValue}>
                {riskPercent >= 60
                  ? t("scanResult.stageAdvanced")
                  : riskPercent >= 30
                    ? t("scanResult.stageEarly")
                    : t("scanResult.stageLow")}
              </span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoKey}>{t("scanResult.severity")}</span>
              <span style={styles.infoValue}>{severity}</span>
            </div>
          </div>
 
          <div style={{ ...styles.signSection, ...styles.exportBlock }} data-pdf-block>
            <div style={styles.signTitle}>{t("scanResult.detectedSigns")}</div>
            {detectedSigns.map((sign) => (
              <div key={sign} style={styles.signItem}>
                <span style={styles.check}>✓</span>
                <span>{sign}</span>
              </div>
            ))}
          </div>
 
          {remedies && remedies.length > 0 && (
            <div style={styles.remedyCard}>
              <div style={styles.exportBlock} data-pdf-block>
                <div style={styles.remedyTitle}>{t("scanResult.remediesTitle")}</div>
                <div style={styles.remedyNote}>
                  {t("scanResult.remediesNote")}
                </div>
              </div>
              {remedies.map((item, idx) => (
                <div
                  key={item.title + idx}
                  style={{ ...styles.remedyRow, ...styles.exportBlock }}
                  data-pdf-block
                >
                  <div style={styles.remedyHead}>
                    <div style={styles.remedyBadge}>{t("scanResult.step")} {idx + 1}</div>
                    <div style={styles.remedyName}>{item.title}</div>
                  </div>
                  <div style={styles.remedyPurpose}>{item.purpose}</div>
                  <div style={styles.remedySteps}>{item.steps}</div>
                  {item.evidence && (
                    <div style={styles.remedyEvidence}>
                      {t("scanResult.source")}: {item.evidence}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
 
        <div style={{ ...styles.actionsCard, ...styles.exportBlock }} data-pdf-block>
          <div style={styles.actionsTitle}>{t("scanResult.immediateActions")}</div>
          <div style={styles.actionPoint}>{t("scanResult.action1")}</div>
          <div style={styles.actionPoint}>
            {t("scanResult.action2")}
          </div>
          <div style={styles.actionPoint}>
            {t("scanResult.action3")}
          </div>
          <div style={styles.actionPoint}>
            {t("scanResult.action4")}
          </div>
          <div style={styles.actionsNote}>
            {t("scanResult.actionsNote")}
          </div>
        </div>
 
        <div style={styles.vetCard}>
          <div style={styles.exportBlock} data-pdf-block>
            <div style={styles.vetTitle}>{t("scanResult.nearbyVets")}</div>
            <div style={styles.vetNote}>
              {t("scanResult.nearbyVetsNote")}
            </div>
          </div>
          {nearbyVets.map((vet) => (
            <div
              key={vet.phone}
              style={{ ...styles.vetRow, ...styles.exportBlock }}
              data-pdf-block
            >
              <div style={styles.vetName}>{vet.name}</div>
              <div style={styles.vetClinic}>{vet.clinic}</div>
              <div style={styles.vetArea}>
                {[vet.city, vet.district, vet.state].filter(Boolean).join(" • ")}
              </div>
              <div style={styles.vetPhone}>{vet.phone}</div>
              {vet.distanceKm != null && (
                <div style={styles.vetDistance}>
                  ~{t("scanResult.awayKm", { count: Math.round(vet.distanceKm) })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {/* ── PDF capture ends here ── */}
 
      <div style={styles.footerRow}>
        <button style={styles.secondaryButton} onClick={handleDownloadPDF}>
          {t("scanResult.downloadPdf")}
        </button>
        <button
          style={styles.primaryButton}
          onClick={() => navigate(`/cow/${cowId}`)}
        >
          {t("scanResult.viewCow")}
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
    width: "100%",
    maxWidth: "960px",
    margin: "0 auto",
  },
  reportWrap: {
    width: "100%",
  },
  exportBlock: {
    breakInside: "avoid",
    pageBreakInside: "avoid",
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
  remedyCard: {
    background: "#f0fdf4",
    border: "1px solid #86efac",
    borderRadius: "18px",
    padding: "14px",
    marginTop: "14px",
    marginBottom: "14px",
  },
  remedyTitle: {
    fontWeight: 800,
    marginBottom: "4px",
    color: "#166534",
  },
  remedyNote: {
    fontSize: "12px",
    color: "#15803d",
    marginBottom: "10px",
  },
  remedyRow: {
    background: "#ffffff",
    borderRadius: "12px",
    padding: "10px",
    border: "1px solid #dcfce7",
    marginBottom: "10px",
  },
  remedyHead: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "6px",
  },
  remedyBadge: {
    fontSize: "11px",
    padding: "4px 8px",
    borderRadius: "10px",
    background: "#dcfce7",
    color: "#166534",
    fontWeight: 700,
  },
  remedyName: {
    fontWeight: 700,
    color: "#0f172a",
  },
  remedyPurpose: {
    fontSize: "13px",
    color: "#166534",
    marginBottom: "6px",
  },
  remedySteps: {
    fontSize: "13px",
    color: "#0f172a",
    lineHeight: 1.5,
    marginBottom: "4px",
  },
  remedyEvidence: {
    fontSize: "12px",
    color: "#15803d",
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
  vetCard: {
    background: "#e0f2fe",
    border: "1px solid #bfdbfe",
    borderRadius: "18px",
    padding: "14px",
    marginBottom: "14px",
  },
  vetTitle: {
    fontWeight: 800,
    marginBottom: "6px",
    color: "#0f172a",
  },
  vetNote: {
    fontSize: "12px",
    color: "#1d4ed8",
    marginBottom: "10px",
  },
  vetRow: {
    background: "#ffffff",
    borderRadius: "12px",
    padding: "10px",
    border: "1px solid #dbeafe",
    marginBottom: "10px",
  },
  vetName: { fontWeight: 700, fontSize: "14px" },
  vetClinic: { fontSize: "13px", color: "#0f172a" },
  vetArea: { fontSize: "12px", color: "#475569" },
  vetPhone: { fontSize: "13px", color: "#1d4ed8", fontWeight: 700 },
  vetDistance: { fontSize: "12px", color: "#0f172a", marginTop: "4px" },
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
