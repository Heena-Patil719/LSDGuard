import React from "react";
import { CircleHelp, Mail, Phone } from "lucide-react";
import HelpSupportLayout from "../components/HelpSupportLayout";
import { helpStyles } from "../components/helpSupportStyles";
import { useLanguage } from "../context/useLanguage";

export default function ContactSupport() {
  const { t } = useLanguage();

  return (
    <HelpSupportLayout
      title={t("menu.contactSupport")}
      subtitle={t(
        "helpPage.contactIntro",
        "These contact details are easy to replace later with your real project support information.",
      )}
    >
      <section style={helpStyles.card}>
        <div style={helpStyles.cardHeader}>
          <div style={helpStyles.iconWrap}>
            <Mail size={18} />
          </div>
          <div>
            <div style={helpStyles.cardTitle}>{t("menu.contactSupport")}</div>
            <div style={helpStyles.cardText}>
              {t(
                "helpPage.contactIntro",
                "These contact details are easy to replace later with your real project support information.",
              )}
            </div>
          </div>
        </div>

        <div style={styles.contactGrid}>
          <a href="mailto:support@yourdomain.com" style={styles.contactTile}>
            <Mail size={18} />
            <div>
              <div style={styles.contactLabel}>{t("helpPage.emailLabel", "Email Support")}</div>
              <div style={styles.contactValue}>support@yourdomain.com</div>
            </div>
          </a>

          <a href="tel:+910000000000" style={styles.contactTile}>
            <Phone size={18} />
            <div>
              <div style={styles.contactLabel}>{t("helpPage.phoneLabel", "Call Support")}</div>
              <div style={styles.contactValue}>+91 00000 00000</div>
            </div>
          </a>
        </div>

        <div style={styles.noticeBox}>
          <CircleHelp size={16} />
          <span>
            {t(
              "helpPage.contactNote",
              "Update these placeholders in HelpSupport.jsx with your actual email, phone number, or WhatsApp support channel before release.",
            )}
          </span>
        </div>
      </section>
    </HelpSupportLayout>
  );
}

const styles = {
  contactGrid: {
    display: "grid",
    gap: "12px",
  },
  contactTile: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    padding: "16px",
    borderRadius: "18px",
    background: "var(--surface-soft)",
    border: "1px solid var(--success-border)",
    color: "var(--text)",
    textDecoration: "none",
  },
  contactLabel: {
    fontSize: "12px",
    fontWeight: "700",
    color: "var(--text-secondary)",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  contactValue: {
    marginTop: "4px",
    fontSize: "15px",
    fontWeight: "700",
    color: "var(--text)",
  },
  noticeBox: {
    marginTop: "14px",
    display: "flex",
    gap: "8px",
    alignItems: "flex-start",
    padding: "14px",
    borderRadius: "16px",
    background: "var(--background)",
    border: "1px dashed var(--app-border)",
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.6,
  },
};
