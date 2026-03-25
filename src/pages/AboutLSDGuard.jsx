import React from "react";
import { ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import HelpSupportLayout from "../components/HelpSupportLayout";
import { helpStyles } from "../components/helpSupportStyles";
import { useLanguage } from "../context/useLanguage";

export default function AboutLSDGuard() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <HelpSupportLayout
      title={t("menu.about")}
      subtitle={t(
        "helpPage.aboutIntro",
        "LSDGuard is designed to help farmers organize cow records, monitor vaccinations, and support early disease awareness.",
      )}
    >
      <section style={helpStyles.card}>
        <div style={helpStyles.cardHeader}>
          <div style={helpStyles.iconWrap}>
            <ShieldCheck size={18} />
          </div>
          <div>
            <div style={helpStyles.cardTitle}>{t("menu.about")}</div>
            <div style={helpStyles.cardText}>
              {t(
                "helpPage.aboutIntro",
                "LSDGuard is designed to help farmers organize cow records, monitor vaccinations, and support early disease awareness.",
              )}
            </div>
          </div>
        </div>

        <div style={styles.aboutGrid}>
          <div style={styles.infoTile}>
            <div style={styles.infoLabel}>{t("helpPage.missionLabel", "Mission")}</div>
            <div style={styles.infoValue}>
              {t(
                "helpPage.missionValue",
                "Make cattle health tracking easier and faster for farmers using one mobile-friendly workflow.",
              )}
            </div>
          </div>

          <div style={styles.infoTile}>
            <div style={styles.infoLabel}>{t("helpPage.featuresLabel", "Includes")}</div>
            <div style={styles.infoValue}>
              {t(
                "helpPage.featuresValue",
                "Cow records, scan uploads, vaccination tracking, disease information, and profile management.",
              )}
            </div>
          </div>

          <div style={styles.infoTile}>
            <div style={styles.infoLabel}>{t("helpPage.versionLabel", "Version")}</div>
            <div style={styles.infoValue}>LSDGuard 1.0</div>
          </div>
        </div>

        <div style={styles.actionRow}>
          <button type="button" style={helpStyles.primaryBtn} onClick={() => navigate("/disease-info")}>
            {t("menu.diseaseInformation")}
          </button>
          <button type="button" style={helpStyles.secondaryBtn} onClick={() => navigate("/home")}>
            {t("helpPage.backHome", "Back to Home")}
          </button>
        </div>
      </section>
    </HelpSupportLayout>
  );
}

const styles = {
  aboutGrid: {
    display: "grid",
    gap: "12px",
  },
  infoTile: {
    padding: "15px",
    borderRadius: "18px",
    background: "linear-gradient(180deg, var(--card) 0%, var(--background) 100%)",
    border: "1px solid var(--app-border)",
  },
  infoLabel: {
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    fontWeight: "700",
    color: "var(--success-text)",
    marginBottom: "6px",
  },
  infoValue: {
    fontSize: "14px",
    lineHeight: 1.6,
    color: "var(--text)",
  },
  actionRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginTop: "16px",
  },
};
