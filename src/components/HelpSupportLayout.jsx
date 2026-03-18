import React from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";

export default function HelpSupportLayout({ title, subtitle, children }) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <button type="button" style={styles.backBtn} onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
        </button>
        <div>
          <div style={styles.eyebrow}>{t("menu.help")}</div>
          <h2 style={styles.title}>{title}</h2>
          <p style={styles.heroText}>{subtitle}</p>
        </div>
      </div>

      <div style={styles.body}>{children}</div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "var(--background)",
    color: "var(--text)",
    fontFamily: "Georgia, 'Times New Roman', serif",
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
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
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
  title: {
    margin: "10px 0 6px",
    fontSize: "28px",
  },
  heroText: {
    margin: 0,
    fontSize: "14px",
    lineHeight: 1.6,
    color: "rgba(255,255,255,0.88)",
  },
  body: {
    padding: "0 16px 24px",
    display: "grid",
    gap: "14px",
  },
};
