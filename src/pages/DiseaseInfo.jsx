import React from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";

export default function DiseaseInfo() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const symptoms = [
    t("diseaseInfo.symptomFever"),
    t("diseaseInfo.symptomMilkDrop"),
    t("diseaseInfo.symptomSkinNodules"),
    t("diseaseInfo.symptomWeakness"),
    t("diseaseInfo.symptomWateryEyes"),
    t("diseaseInfo.symptomNasalDischarge"),
  ];

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>
          {"<-"}
        </button>

        <div>
          <div style={styles.eyebrow}>{t("diseaseInfo.eyebrow")}</div>
          <h2 style={styles.heroTitle}>{t("diseaseInfo.title")}</h2>
          <p style={styles.heroText}>{t("diseaseInfo.heroText")}</p>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.alert}>{t("diseaseInfo.alert")}</div>

        <InfoCard title={t("diseaseInfo.whatIsTitle")}>
          <p style={styles.paragraph}>{t("diseaseInfo.whatIsP1")}</p>
          <p style={styles.paragraph}>{t("diseaseInfo.whatIsP2")}</p>
        </InfoCard>

        <InfoCard title={t("diseaseInfo.symptomsTitle")}>
          <div style={styles.symptomsGrid}>
            {symptoms.map((item) => (
              <div key={item} style={styles.symptom}>
                {item}
              </div>
            ))}
          </div>
        </InfoCard>

        <InfoCard title={t("diseaseInfo.stagesTitle")}>
          <Stage title={t("diseaseInfo.stage1Title")} text={t("diseaseInfo.stage1Text")} />
          <Stage title={t("diseaseInfo.stage2Title")} text={t("diseaseInfo.stage2Text")} />
          <Stage title={t("diseaseInfo.stage3Title")} text={t("diseaseInfo.stage3Text")} />
          <Stage title={t("diseaseInfo.stage4Title")} text={t("diseaseInfo.stage4Text")} />
          <Stage title={t("diseaseInfo.stage5Title")} text={t("diseaseInfo.stage5Text")} />
        </InfoCard>

        <InfoCard title={t("diseaseInfo.preventionTitle")}>
          <ul style={styles.list}>
            <li>{t("diseaseInfo.prevention1")}</li>
            <li>{t("diseaseInfo.prevention2")}</li>
            <li>{t("diseaseInfo.prevention3")}</li>
            <li>{t("diseaseInfo.prevention4")}</li>
            <li>{t("diseaseInfo.prevention5")}</li>
          </ul>
        </InfoCard>

        <InfoCard title={t("diseaseInfo.awarenessTitle")}>
          <p style={styles.paragraph}>{t("diseaseInfo.awarenessText")}</p>
        </InfoCard>
      </div>
    </div>
  );
}

function InfoCard({ title, children }) {
  return (
    <div style={styles.card}>
      <h3 style={styles.cardTitle}>{title}</h3>
      {children}
    </div>
  );
}

function Stage({ title, text }) {
  return (
    <div style={styles.stage}>
      <b>{title}</b>
      <p style={{ margin: "6px 0 0" }}>{text}</p>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "var(--background)",
    fontFamily: "Georgia, 'Times New Roman', serif",
    color: "var(--text)",
  },

  hero: {
    margin: "16px",
    padding: "18px",
    borderRadius: "28px",
    background: "linear-gradient(135deg, #218a4d 0%, #39b86b 100%)",
    color: "white",
    boxShadow: "0 18px 34px rgba(33, 138, 77, 0.2)",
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
    marginBottom: "18px",
    padding: 0,
  },

  eyebrow: {
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontWeight: "700",
    opacity: 0.85,
  },

  heroTitle: {
    margin: "10px 0 6px",
    fontSize: "28px",
  },

  heroText: {
    margin: 0,
    fontSize: "14px",
    lineHeight: 1.6,
    color: "rgba(255,255,255,0.88)",
  },

  content: {
    padding: "0 16px 24px",
    display: "grid",
    gap: "14px",
  },

  alert: {
    background: "linear-gradient(135deg, var(--warning-soft-2) 0%, var(--warning-soft) 100%)",
    color: "var(--warning-text)",
    padding: "16px",
    borderRadius: "22px",
    fontSize: "14px",
    fontWeight: "700",
    boxShadow: "0 12px 26px rgba(146, 111, 44, 0.08)",
    border: "1px solid var(--warning-border)",
  },

  card: {
    background: "var(--card)",
    padding: "18px",
    borderRadius: "24px",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
    border: "1px solid var(--app-border)",
    fontSize: "14px",
    lineHeight: "1.6",
  },

  cardTitle: {
    margin: "0 0 12px",
    color: "var(--text)",
  },

  paragraph: {
    margin: "0 0 10px",
    textAlign: "justify",
    color: "var(--text-secondary)",
  },

  symptomsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginTop: "10px",
  },

  symptom: {
    background: "var(--background)",
    padding: "12px",
    borderRadius: "14px",
    fontSize: "13px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    border: "1px solid var(--app-border)",
  },

  stage: {
    borderLeft: "4px solid #22c55e",
    paddingLeft: "12px",
    marginBottom: "14px",
    color: "var(--text-secondary)",
  },

  list: {
    paddingLeft: "18px",
    margin: 0,
    color: "var(--text-secondary)",
    lineHeight: 1.8,
  },
};
