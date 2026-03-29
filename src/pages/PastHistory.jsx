import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { useResolvedImage } from "../hooks/useResolvedImage";
import { getCowScans } from "../services/api";
import { apiBase } from "../utils/api";
import { getUploadedFileUrl } from "../utils/image";

export default function PastHistory() {
  const { t, translateCowName } = useLanguage();
  const navigate = useNavigate();
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [cows, setCows] = useState([]);
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  const [month, setMonth] = useState("all");
  const [year, setYear] = useState("all");
  const [severity, setSeverity] = useState("all");
  const [search, setSearch] = useState("");
  const PAGE_SIZE = 8;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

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

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!storedUser?._id) {
          setCows([]);
          setScans([]);
          return;
        }

        const cowRes = await fetch(`${apiBase}/cow/user/${storedUser._id}`);
        if (!cowRes.ok) {
          throw new Error("Failed to load cows");
        }

        const cowData = await cowRes.json();
        const cowList = Array.isArray(cowData) ? cowData : [];
        setCows(cowList);

        const scanLists = await Promise.all(
          cowList.map(async (cow) => {
            try {
              const list = await getCowScans(cow._id);
              return (list || []).map((scan) => ({ ...scan, cow }));
            } catch (_err) {
              return [];
            }
          }),
        );
        const allScans = scanLists.flat().sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        );
        setScans(allScans);
      } catch (err) {
        console.error(err);
        setError(t("cowDetails.fetchFailed", "Failed to load history"));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [storedUser?._id, t]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [month, year, severity, search]);

  const filtered = useMemo(() => {
    return scans.filter((scan) => {
      const d = new Date(scan.createdAt);
      const mOk = month === "all" || d.getMonth() === Number(month);
      const yOk = year === "all" || d.getFullYear() === Number(year);
      const sOk =
        severity === "all" ||
        (scan.severity || "").toLowerCase() === severity.toLowerCase();
      const text = `${translateCowName(scan.cow?.cowName || "")} ${scan.cow?._id || ""}`.toLowerCase();
      const qOk = text.includes(search.toLowerCase());
      return mOk && yOk && sOk && qOk;
    });
  }, [scans, month, year, severity, search, translateCowName]);

  const visibleScans = filtered.slice(0, visibleCount);

  const severityTone = (sev) => {
    const key = (sev || "none").toLowerCase();
    if (key === "severe") return { bg: "#fee2e2", fg: "#b91c1c" };
    if (key === "moderate") return { bg: "#ffedd5", fg: "#9a3412" };
    if (key === "mild") return { bg: "#fef3c7", fg: "#92400e" };
    return { bg: "#dcfce7", fg: "#166534" };
  };

  const handleOpenResult = (scan) => {
    const created = new Date(scan.createdAt);
    const previewFile = scan.side || scan.neck || scan.back || null;
    const village =
      scan.villageName ||
      scan.village ||
      scan.cow?.village ||
      storedUser?.location ||
      storedUser?.village ||
      "Unknown";
    const severityLabel = (scan.severity || "None").toString();
    const symptoms = {
      fever: scan.symptom_fever || scan.earlySymptoms?.fever,
      milkReduced: scan.symptom_milkReduced || scan.earlySymptoms?.milkReduced,
      eatingLess: scan.symptom_eatingLess || scan.earlySymptoms?.eatingLess,
      discharge: scan.symptom_discharge || scan.earlySymptoms?.discharge,
    };
    const remedies = buildRemedies(severityLabel, symptoms);

    navigate(`/scan-result/${scan.cow?._id || ""}`, {
      state: {
        cowId: scan.cow?._id,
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
        village,
        villageName: village,
        animalAge: scan.animalAge,
        earlySymptoms: scan.earlySymptoms,
        remedies,
        preview: previewFile
          ? getUploadedFileUrl(previewFile)
          : null,
        ownerName: scan.cow?.ownerName || storedUser?.name || "",
      },
    });
  };

  const handleUploadFirst = () => {
    if (cows.length > 0) {
      navigate(`/scan/${cows[0]._id}`);
    } else {
      navigate("/add-cow");
    }
  };

  if (loading) return <div style={styles.page}>{t("cowDetails.loading")}</div>;
  if (error) return <div style={styles.page}>{error}</div>;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>←</button>
        <div>
          <div style={styles.eyebrow}>{t("home.viewPastHistory", "Past History")}</div>
          <h2 style={styles.title}>{t("home.pastHistoryTitle", "All Scan History")}</h2>
          <p style={styles.sub}>{t("home.pastHistorySub", "Filter and open previous scan reports")}</p>
        </div>
      </div>

      <div style={styles.filterCard}>
        <div style={styles.filterGrid}>
          <select value={month} onChange={(e) => setMonth(e.target.value)} style={styles.select}>
            <option value="all">{t("common.month")}</option>
            {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m,i)=>(
              <option key={m} value={i}>{m}</option>
            ))}
          </select>
          <select value={year} onChange={(e) => setYear(e.target.value)} style={styles.select}>
            <option value="all">{t("common.year")}</option>
            {[2026,2025,2024,2023].map((y)=>(
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select value={severity} onChange={(e)=>setSeverity(e.target.value)} style={styles.select}>
            <option value="all">{t("scanResult.all", "All severity")}</option>
            <option value="mild">{t("scanResult.mild","Mild")}</option>
            <option value="moderate">{t("scanResult.moderate","Moderate")}</option>
            <option value="severe">{t("scanResult.severe","Severe")}</option>
          </select>
          <input
            value={search}
            onChange={(e)=>setSearch(e.target.value)}
            placeholder={t("home.searchCow","Search cow")}
            style={styles.search}
          />
        </div>
      </div>

      {filtered.length === 0 && (
        <div style={styles.empty}>
          <div style={styles.emptyTitle}>
            {t("home.noPastScans", "No past scans yet. Upload your first scan to see history here.")}
          </div>
          <button style={styles.primaryBtn} onClick={handleUploadFirst}>
            {t("home.uploadFirstScan", "Upload Scan")}
          </button>
        </div>
      )}

      {visibleScans.map((scan) => {
        const created = new Date(scan.createdAt);
        const pdf = scan.reportFile
          ? getUploadedFileUrl(scan.reportFile)
          : null;
        const tone = severityTone(scan.severity);
        return (
          <div key={scan._id} style={styles.scanRow}>
            <div style={styles.rowTop}>
              <div style={styles.badge}>{created.toLocaleString()}</div>
              <div style={styles.cowName}>{translateCowName(scan.cow?.cowName || "Unknown")}</div>
              <div style={styles.metaLine}>
                {t("cowDetails.owner", "Owner")}: {scan.cow?.ownerName || t("common.na", "N/A")} - {scan.villageName || scan.village || t("common.na", "N/A")}
              </div>
            </div>

            <div style={styles.rowMeta}>
              <div style={styles.severity(tone)}>
                {scan.severity || t("scanResult.unknown","Unknown")}
              </div>
              <div style={styles.percent}>{Number(scan.lsd_percent || 0).toFixed(1)}%</div>
            </div>
            <div style={styles.rowBottom}>
              {pdf ? (
                <a style={styles.link} href={pdf} target="_blank" rel="noreferrer">
                  {t("cowDetails.viewReport","View PDF")}
                </a>
              ) : (
                <span style={styles.muted}>{t("cowDetails.noPdfFound","PDF not available")}</span>
              )}
              <button
                type="button"
                style={styles.outlineBtn}
                onClick={() => handleOpenResult(scan)}
              >
                {t("home.openResult", "Open result")}
              </button>
              <div style={styles.thumbs}>
                {["side", "neck", "back"].map((part) => {
                  const f = scan[part];
                  if (!f) return null;
                  return (
                    <HistoryThumb
                      key={part}
                      file={f}
                      alt={part}
                      onOpen={setPreviewImage}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}

      {filtered.length > visibleCount && (
        <button
          style={styles.loadMore}
          type="button"
          onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
        >
          {t("common.loadMore", "Load more")}
        </button>
      )}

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

function HistoryThumb({ file, alt, onOpen }) {
  const resolvedSrc = useResolvedImage(getUploadedFileUrl(file));
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setHidden(false);
  }, [file]);

  if (!file || hidden || !resolvedSrc) return null;

  return (
    <button
      type="button"
      style={styles.thumbButton}
      onClick={() => onOpen(resolvedSrc)}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        style={styles.thumb}
        onError={() => setHidden(true)}
      />
    </button>
  );
}

const styles = {
  page:{padding:"16px",background:"var(--background)",color:"var(--text)",minHeight:"100vh",fontFamily:"Georgia, 'Times New Roman', serif"},
  header:{background:"linear-gradient(135deg, #218a4d 0%, #39b86b 100%)",color:"white",borderRadius:"24px",padding:"16px",display:"flex",gap:"12px",alignItems:"center",marginBottom:"14px"},
  backBtn:{width:"40px",height:"40px",borderRadius:"14px",border:"1px solid rgba(255,255,255,0.2)",background:"rgba(255,255,255,0.14)",color:"white",fontSize:"24px",cursor:"pointer"},
  eyebrow:{fontSize:"12px",textTransform:"uppercase",letterSpacing:"0.08em",fontWeight:"700",opacity:0.85},
  title:{margin:"6px 0",fontSize:"24px"},
  sub:{margin:0,fontSize:"14px",color:"rgba(255,255,255,0.9)"},
  filterCard:{background:"var(--card)",borderRadius:"18px",padding:"12px",border:"1px solid var(--app-border)",marginBottom:"12px"},
  filterGrid:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:"8px"},
  select:{width:"100%",padding:"10px",borderRadius:"12px",border:"1px solid var(--app-border)",background:"var(--input)",color:"var(--text)"},
  search:{width:"100%",padding:"10px",borderRadius:"12px",border:"1px solid var(--app-border)",background:"var(--input)",color:"var(--text)"},
  scanRow:{background:"var(--card)",border:"1px solid var(--app-border)",borderRadius:"16px",padding:"12px",marginBottom:"10px",boxShadow:"0 10px 18px rgba(35,74,42,0.06)"},
  rowTop:{display:"flex",flexWrap:"wrap",gap:"8px",alignItems:"center",marginBottom:"8px"},
  badge:{padding:"6px 10px",borderRadius:"10px",background:"var(--background)",border:"1px solid var(--app-border)",fontSize:"12px"},
  cowName:{fontWeight:"700",fontSize:"14px"},
  severity:(tone)=>({
    padding:"6px 10px",
    borderRadius:"10px",
    background:tone.bg,
    color:tone.fg,
    fontWeight:"700",
    fontSize:"12px",
    textTransform:"capitalize"
  }),
  percent:{padding:"6px 10px",borderRadius:"10px",background:"#e0f2fe",color:"#075985",fontWeight:"700",fontSize:"12px"},
  rowBottom:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"10px",flexWrap:"wrap"},
  link:{padding:"8px 12px",borderRadius:"10px",background:"linear-gradient(135deg, #219653 0%, #34b566 100%)",color:"white",textDecoration:"none",fontWeight:"700",fontSize:"12px"},
  outlineBtn:{padding:"8px 12px",borderRadius:"10px",border:"1px solid var(--app-border)",background:"var(--background)",color:"var(--text)",fontWeight:"700",fontSize:"12px",cursor:"pointer"},
  muted:{color:"var(--text-secondary)",fontSize:"12px"},
  thumbs:{display:"flex",gap:"8px"},
  thumbButton:{padding:0,border:"none",background:"transparent",cursor:"zoom-in"},
  thumb:{width:"70px",height:"60px",objectFit:"cover",borderRadius:"8px",border:"1px solid var(--app-border)"},
  empty:{padding:"14px",borderRadius:"14px",border:"1px dashed var(--app-border)",color:"var(--text-secondary)",textAlign:"center",display:"grid",gap:"10px",justifyItems:"center"},
  emptyTitle:{fontWeight:"700",color:"var(--text)"},
  primaryBtn:{padding:"10px 14px",borderRadius:"12px",border:"none",background:"linear-gradient(135deg, #219653 0%, #34b566 100%)",color:"white",fontWeight:"700",cursor:"pointer"},
  loadMore:{width:"100%",padding:"12px",borderRadius:"12px",border:"1px solid var(--app-border)",background:"var(--background)",color:"var(--text)",fontWeight:"700",cursor:"pointer"},
  metaLine:{fontSize:"12px",color:"var(--text-secondary)",fontWeight:"600"},
  rowMeta:{display:"flex",gap:"8px",alignItems:"center",marginBottom:"8px"},
  previewOverlay:{position:"fixed",inset:0,background:"rgba(0,0,0,0.82)",display:"flex",alignItems:"center",justifyContent:"center",padding:"20px",zIndex:1000},
  previewImage:{maxWidth:"min(92vw, 1100px)",maxHeight:"90vh",borderRadius:"14px",boxShadow:"0 20px 40px rgba(0,0,0,0.35)",objectFit:"contain",background:"#111"},
};
