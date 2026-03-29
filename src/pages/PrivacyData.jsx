import React from "react";
import { Database, FileText, MapPin, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import HelpSupportLayout from "../components/HelpSupportLayout";
import { helpStyles } from "../components/helpSupportStyles";
import { useLanguage } from "../context/useLanguage";

export default function PrivacyData() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const sections = [
    {
      icon: Database,
      title: t("privacyPage.dataCollectedTitle", "What LSDGuard stores"),
      text: t(
        "privacyPage.dataCollectedText",
        "LSDGuard stores only the project data needed for your workflow: farmer profile details, village/location, cow records, vaccination details, scan images, scan results, and uploaded health reports.",
      ),
    },
    {
      icon: FileText,
      title: t("privacyPage.scanUseTitle", "How scan files are used"),
      text: t(
        "privacyPage.scanUseText",
        "Uploaded cow images are used to generate LSD scan results, save scan history for that farmer, and build downloadable/viewable reports inside the app. Reports and scan history stay linked to the cow record.",
      ),
    },
    {
      icon: MapPin,
      title: t("privacyPage.locationTitle", "How location is used"),
      text: t(
        "privacyPage.locationText",
        "Village or location is used to prefill farmer details, support outbreak map context, and organize records. LSDGuard does not need continuous live tracking after sign in.",
      ),
    },
    {
      icon: ShieldCheck,
      title: t("privacyPage.controlTitle", "Your control"),
      text: t(
        "privacyPage.controlText",
        "Farmers can update profile details, add or remove cows, and manage their own scan history and documents through the app workflow. Only the logged-in user should see and manage their herd records.",
      ),
    },
  ];

  return (
    <HelpSupportLayout
      title={t("menu.privacy")}
      subtitle={t(
        "privacyPage.subtitle",
        "Understand what project data is stored, why it is used, and what the farmer can control inside LSDGuard.",
      )}
    >
      <section style={helpStyles.card}>
        <div style={helpStyles.cardHeader}>
          <div style={helpStyles.iconWrap}>
            <ShieldCheck size={18} />
          </div>
          <div>
            <div style={helpStyles.cardTitle}>
              {t("privacyPage.overviewTitle", "Privacy overview")}
            </div>
            <div style={helpStyles.cardText}>
              {t(
                "privacyPage.overviewText",
                "This project is designed around farmer records, cow monitoring, vaccination reminders, and scan-based LSD reporting. The app should only keep the information required to make those features work properly.",
              )}
            </div>
          </div>
        </div>

        <div style={styles.sectionList}>
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <div key={section.title} style={styles.sectionRow}>
                <div style={styles.sectionIcon}>
                  <Icon size={18} />
                </div>
                <div>
                  <div style={styles.sectionTitle}>{section.title}</div>
                  <div style={styles.sectionText}>{section.text}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section style={helpStyles.card}>
        <div style={helpStyles.cardHeader}>
          <div style={helpStyles.iconWrap}>
            <FileText size={18} />
          </div>
          <div>
            <div style={helpStyles.cardTitle}>
              {t("privacyPage.projectFitTitle", "Important for this project")}
            </div>
            <div style={helpStyles.cardText}>
              {t(
                "privacyPage.projectFitText",
                "The app does not collect unrelated farm data such as feeding schedules, movement tracking, or extra livestock metrics unless they are explicitly part of a feature already present in LSDGuard.",
              )}
            </div>
          </div>
        </div>

        <div style={styles.noteBox}>
          <strong style={styles.noteTitle}>
            {t("privacyPage.projectRuleTitle", "Project rule")}
          </strong>
          <div style={styles.noteText}>
            {t(
              "privacyPage.projectRuleText",
              "Only keep and show data that your current project actually uses: profile details, cows, vaccinations, scan images, scan severity/results, location context, and health reports.",
            )}
          </div>
        </div>
      </section>

      <section style={helpStyles.card}>
        <div style={helpStyles.cardHeader}>
          <div style={helpStyles.iconWrap}>
            <Database size={18} />
          </div>
          <div>
            <div style={helpStyles.cardTitle}>
              {t("privacyPage.actionsTitle", "Farmer actions")}
            </div>
            <div style={helpStyles.cardText}>
              {t(
                "privacyPage.actionsText",
                "Use these existing parts of LSDGuard to manage your own data.",
              )}
            </div>
          </div>
        </div>

        <div style={styles.actionGrid}>
          <button type="button" style={helpStyles.secondaryBtn} onClick={() => navigate("/edit-profile")}>
            {t("privacyPage.editProfileBtn", "Edit Profile")}
          </button>
          <button type="button" style={helpStyles.secondaryBtn} onClick={() => navigate("/cows")}>
            {t("privacyPage.manageCowsBtn", "Manage Cows")}
          </button>
          <button type="button" style={helpStyles.secondaryBtn} onClick={() => navigate("/past-history")}>
            {t("privacyPage.viewHistoryBtn", "View Scan History")}
          </button>
        </div>
      </section>
    </HelpSupportLayout>
  );
}

const styles = {
  sectionList: {
    display: "grid",
    gap: "12px",
  },
  sectionRow: {
    display: "grid",
    gridTemplateColumns: "40px 1fr",
    gap: "12px",
    padding: "14px",
    borderRadius: "18px",
    background: "var(--surface-soft)",
    border: "1px solid var(--success-border)",
  },
  sectionIcon: {
    width: "40px",
    height: "40px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #239554 0%, #3ac06c 100%)",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: "14px",
    fontWeight: "700",
    color: "var(--text)",
  },
  sectionText: {
    marginTop: "5px",
    fontSize: "13px",
    lineHeight: 1.6,
    color: "var(--text-secondary)",
  },
  noteBox: {
    padding: "16px",
    borderRadius: "18px",
    background: "linear-gradient(135deg, var(--warning-soft) 0%, var(--card) 100%)",
    border: "1px solid var(--warning-border)",
  },
  noteTitle: {
    display: "block",
    marginBottom: "6px",
    color: "var(--warning-text)",
  },
  noteText: {
    fontSize: "13px",
    lineHeight: 1.6,
    color: "var(--warning-text)",
  },
  actionGrid: {
    display: "grid",
    gap: "10px",
  },
};
