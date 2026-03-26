import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { getUserProfileImageUrl } from "../utils/image";
import { useResolvedImage } from "../hooks/useResolvedImage";

export default function HamburgerDrawer({ open, onClose, userName, user, setTheme }) {
  const navigate = useNavigate();
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showThemeOptions, setShowThemeOptions] = useState(false);
  const [imageBroken, setImageBroken] = useState(false);
  const { language, setLanguage, availableLanguages, t } = useLanguage();
  const currentLanguageName = t(`language.names.${language}`, language.toUpperCase());
  const [themeMode, setThemeMode] = useState(localStorage.getItem("theme") || "light");
  const profileImageUrl = getUserProfileImageUrl(user);
  const resolvedProfileImageUrl = useResolvedImage(profileImageUrl);

  useEffect(() => {
    setImageBroken(false);
  }, [resolvedProfileImageUrl]);

  const changeTheme = (mode) => {
    document.body.setAttribute("data-theme", mode);
    document.documentElement.setAttribute("data-theme", mode);
    localStorage.setItem("theme", mode);
    if (setTheme) {
      setTheme(mode);
    }
    setThemeMode(mode);
  };

  const changeLanguage = (nextLanguage) => {
    setLanguage(nextLanguage);
    setShowLanguageModal(false);
  };

  if (!open) return null;

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.drawer} onClick={(e) => e.stopPropagation()}>
        <div style={styles.profileSection} onClick={() => navigate("/edit-profile")}>
          <div style={styles.avatar}>
            {resolvedProfileImageUrl && !imageBroken ? (
              <img
                src={resolvedProfileImageUrl}
                alt="profile"
                style={styles.avatarImg}
                onError={() => setImageBroken(true)}
              />
            ) : (
              "FP"
            )}
          </div>

          <div style={{ flex: 1 }}>
            <div style={styles.nameText}>{userName}</div>
            <div style={styles.roleText}>{t("common.farmerProfile")}</div>
          </div>

          <div style={styles.editMark}>{t("common.edit")}</div>
        </div>

        <div style={styles.sectionTitle}>{t("menu.healthMonitoring")}</div>
        <div style={styles.item} onClick={() => navigate("/vaccination")}>{t("menu.vaccinationTracker")}</div>
        <div style={styles.item} onClick={() => navigate("/disease-info")}>{t("menu.diseaseInformation")}</div>
        <div style={styles.item} onClick={() => navigate("/notifications")}>{t("menu.notifications")}</div>

        <div style={styles.sectionTitle}>{t("menu.settings")}</div>
        <div style={styles.itemColumn}>
          <button
            type="button"
            style={styles.itemDropdownTrigger}
            onClick={() => setShowThemeOptions((current) => !current)}
          >
            <span>{t("menu.appearance")}</span>
            <span style={styles.dropdownArrow}>{showThemeOptions ? "▴" : "▾"}</span>
          </button>
          {showThemeOptions ? (
            <div style={styles.dropdownOptions}>
              <button
                type="button"
                style={{
                  ...styles.dropdownOption,
                  ...(themeMode === "light" ? styles.activeDropdownOption : null),
                }}
                onClick={() => changeTheme("light")}
              >
                {t("menu.lightTheme")}
              </button>
              <button
                type="button"
                style={{
                  ...styles.dropdownOption,
                  ...(themeMode === "dark" ? styles.activeDropdownOption : null),
                }}
                onClick={() => changeTheme("dark")}
              >
                {t("menu.darkTheme")}
              </button>
            </div>
          ) : null}
        </div>
        <div style={styles.item} onClick={() => setShowLanguageModal(true)}>
          {t("menu.language")} - {currentLanguageName}
        </div>
        <div style={styles.item}>{t("menu.privacy")}</div>

        <div style={styles.sectionTitle}>{t("menu.help")}</div>
        <div style={styles.item} onClick={() => navigate("/help/scanner")}>
          {t("menu.scannerHelp")}
        </div>
        <div style={styles.item} onClick={() => navigate("/help/contact")}>
          {t("menu.contactSupport")}
        </div>
        <div style={styles.item} onClick={() => navigate("/help/about")}>
          {t("menu.about")}
        </div>

        <div style={styles.logout} onClick={logout}>{t("common.logout")}</div>
      </div>

      {showLanguageModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>{t("language.select")}</h3>
            <p style={styles.modalText}>
              {t("language.current")}: {currentLanguageName}
            </p>
            <p style={styles.modalHint}>{t("language.saveHint")}</p>

            {availableLanguages.map((item) => (
              <button
                key={item.code}
                style={{
                  ...styles.themeBtn,
                  ...(language === item.code ? styles.activeLanguageBtn : null),
                }}
                onClick={() => changeLanguage(item.code)}
              >
                {t(`language.names.${item.code}`, item.label)}
              </button>
            ))}

            <button style={styles.cancelBtn} onClick={() => setShowLanguageModal(false)}>
              {t("common.cancel")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  overlay: {
    position: "absolute",
    inset: 0,
    background: "var(--overlay)",
    zIndex: 1000,
    overflow: "hidden",
    backdropFilter: "blur(4px)",
  },

  drawer: {
    width: "280px",
    height: "100%",
    background: "linear-gradient(180deg, var(--card) 0%, var(--background) 100%)",
    padding: "18px",
    color: "var(--text)",
    boxShadow: "10px 0 28px rgba(0,0,0,0.12)",
    borderTopRightRadius: "24px",
    borderBottomRightRadius: "24px",
  },

  profileSection: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "18px",
    cursor: "pointer",
    background: "var(--input)",
    padding: "12px",
    borderRadius: "18px",
  },

  avatar: {
    width: "48px",
    height: "48px",
    borderRadius: "16px",
    background: "linear-gradient(135deg, #2fb765 0%, #65c986 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    overflow: "hidden",
    fontWeight: "700",
  },

  avatarImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  nameText: {
    fontWeight: "700",
    color: "var(--text)",
  },

  roleText: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    marginTop: "3px",
  },

  editMark: {
    fontSize: "11px",
    fontWeight: "700",
    color: "var(--success-text)",
  },

  sectionTitle: {
    marginTop: "14px",
    marginBottom: "8px",
    fontWeight: "700",
    fontSize: "12px",
    color: "var(--text-secondary)",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },

  item: {
    padding: "12px 10px",
    cursor: "pointer",
    fontSize: "14px",
    color: "var(--text)",
    borderRadius: "14px",
  },

  itemColumn: {
    padding: "0",
    borderRadius: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },

  itemDropdownTrigger: {
    padding: "12px 10px",
    borderRadius: "14px",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: "14px",
    color: "var(--text)",
    textAlign: "left",
  },

  dropdownArrow: {
    fontSize: "16px",
    color: "var(--text-secondary)",
  },

  dropdownOptions: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    padding: "0 10px 4px",
  },

  dropdownOption: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    background: "var(--input)",
    color: "var(--text)",
    fontSize: "14px",
    outline: "none",
    cursor: "pointer",
    textAlign: "left",
  },

  activeDropdownOption: {
    border: "1px solid var(--success-border)",
    color: "var(--success-text)",
    background: "var(--surface-soft)",
  },

  logout: {
    marginTop: "22px",
    color: "var(--danger-text)",
    cursor: "pointer",
    fontWeight: "700",
    padding: "12px 10px",
    borderRadius: "14px",
    background: "var(--danger-soft)",
    textAlign: "center",
  },

  modalOverlay: {
    position: "absolute",
    inset: 0,
    background: "var(--overlay-strong)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2000,
  },

  modal: {
    background: "var(--card)",
    padding: "22px",
    borderRadius: "22px",
    width: "270px",
    textAlign: "center",
    boxShadow: "0 18px 34px rgba(0,0,0,0.18)",
  },

  modalTitle: {
    margin: "0 0 18px",
    color: "var(--text)",
  },

  modalText: {
    margin: "0 0 8px",
    color: "var(--text)",
    fontSize: "14px",
    fontWeight: "700",
  },

  modalHint: {
    margin: "0 0 16px",
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.5,
  },

  themeBtn: {
    width: "100%",
    padding: "13px",
    marginBottom: "10px",
    border: "none",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #239554 0%, #3ac06c 100%)",
    color: "white",
    fontWeight: "700",
    cursor: "pointer",
  },

  activeLanguageBtn: {
    boxShadow: "0 0 0 2px rgba(35, 149, 84, 0.18)",
    transform: "translateY(-1px)",
  },

  cancelBtn: {
    width: "100%",
    padding: "12px",
    border: "none",
    borderRadius: "14px",
    background: "var(--input)",
    cursor: "pointer",
    color: "var(--text-secondary)",
    fontWeight: "700",
  },
};
