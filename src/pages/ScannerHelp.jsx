import React from "react";
import { ScanSearch } from "lucide-react";
import HelpSupportLayout from "../components/HelpSupportLayout";
import { helpStyles } from "../components/helpSupportStyles";
import { useLanguage } from "../context/useLanguage";

export default function ScannerHelp() {
  const { t } = useLanguage();

  const steps = [
    {
      title: t("helpPage.step1Title", "Choose the right cow"),
      text: t(
        "helpPage.step1Text",
        "Open the dashboard, pick a registered cow, and then start a new scan from Quick Actions.",
      ),
    },
    {
      title: t("helpPage.step2Title", "Upload at least 3 images"),
      text: t(
        "helpPage.step2Text",
        "Add clear views such as side, neck, back, or legs. More images usually improve scan quality.",
      ),
    },
    {
      title: t("helpPage.step3Title", "Check image quality"),
      text: t(
        "helpPage.step3Text",
        "Use daylight, keep the cow centered, and make sure the skin area is visible without blur.",
      ),
    },
    {
      title: t("helpPage.step4Title", "Review the result"),
      text: t(
        "helpPage.step4Text",
        "Compare the scan output with disease information and vaccination history before taking action.",
      ),
    },
  ];

  return (
    <HelpSupportLayout
      title={t("menu.scannerHelp")}
      subtitle={t(
        "helpPage.scannerIntro",
        "Follow these steps to get clearer scan results and better detection confidence.",
      )}
    >
      <section style={helpStyles.card}>
        <div style={helpStyles.cardHeader}>
          <div style={helpStyles.iconWrap}>
            <ScanSearch size={18} />
          </div>
          <div>
            <div style={helpStyles.cardTitle}>{t("menu.scannerHelp")}</div>
            <div style={helpStyles.cardText}>
              {t(
                "helpPage.scannerIntro",
                "Follow these steps to get clearer scan results and better detection confidence.",
              )}
            </div>
          </div>
        </div>

        <div style={styles.stepList}>
          {steps.map((item, index) => (
            <div key={item.title} style={styles.stepRow}>
              <div style={styles.stepNum}>{index + 1}</div>
              <div>
                <div style={styles.stepTitle}>{item.title}</div>
                <div style={styles.stepText}>{item.text}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={styles.tipBox}>
          <strong style={styles.tipTitle}>{t("helpPage.tipTitle", "Best practice")}</strong>
          <div style={styles.tipText}>
            {t(
              "helpPage.tipText",
              "If the first scan is unclear, retake photos from different angles instead of reusing the same blurry image.",
            )}
          </div>
        </div>
      </section>
    </HelpSupportLayout>
  );
}

const styles = {
  stepList: {
    display: "grid",
    gap: "12px",
  },
  stepRow: {
    display: "grid",
    gridTemplateColumns: "36px 1fr",
    gap: "12px",
    padding: "14px",
    borderRadius: "18px",
    background: "var(--surface-soft)",
    border: "1px solid var(--success-border)",
  },
  stepNum: {
    width: "36px",
    height: "36px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #239554 0%, #3ac06c 100%)",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
  },
  stepTitle: {
    fontSize: "14px",
    fontWeight: "700",
    color: "var(--text)",
  },
  stepText: {
    marginTop: "5px",
    fontSize: "13px",
    lineHeight: 1.6,
    color: "var(--text-secondary)",
  },
  tipBox: {
    marginTop: "14px",
    padding: "16px",
    borderRadius: "18px",
    background: "linear-gradient(135deg, var(--warning-soft) 0%, var(--card) 100%)",
    border: "1px solid var(--warning-border)",
  },
  tipTitle: {
    display: "block",
    color: "var(--warning-text)",
    marginBottom: "6px",
  },
  tipText: {
    fontSize: "13px",
    lineHeight: 1.6,
    color: "var(--warning-text)",
  },
};
