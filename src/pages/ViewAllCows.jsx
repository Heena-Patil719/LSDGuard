import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { useTranslatedTexts } from "../hooks/useTranslatedText";
import { apiBase, getCowImageUrl } from "../utils/image";

const getStoredUserId = () => {
  try {
    const rawUser = localStorage.getItem("user");
    if (!rawUser) return "";

    const user = JSON.parse(rawUser);
    return user?._id || user?.id || user?.userId || "";
  } catch (error) {
    console.error("Could not parse stored user:", error);
    return "";
  }
};
 
export default function ViewAllCows({ onClose }) {
  const [cows, setCows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [brokenImages, setBrokenImages] = useState({});
  const navigate = useNavigate();
  const { t } = useLanguage();
  const translatedNames = useTranslatedTexts(cows.map((cow) => cow.cowName));
  const translatedNameMap = new Map(
    cows.map((cow, index) => [cow.cowName, translatedNames[index] || cow.cowName]),
  );
 
  useEffect(() => {
    const userId = getStoredUserId();
    if (!userId) {
      setLoading(false);
      return;
    }

    fetch(`${apiBase}/cow/user/${userId}`)
      .then(async (res) => {
        const data = await res.json().catch(() => []);
        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch cows");
        }
        return data;
      })
      .then((data) => {
        setError("");
        setCows(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.log("Fetch error:", err);
        setError(err.message || "Failed to load cows");
        setCows([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleClose = () => {
    if (typeof onClose === "function") {
      onClose();
      return;
    }

    navigate(-1);
  };
 
  return (
    <div style={styles.overlay}>
      <div style={styles.popup}>
        <div style={styles.header}>
          <h2 style={styles.title}>{t("viewAllCows.title")}</h2>
          <button style={styles.closeBtn} onClick={handleClose}>
            {"<-"}
          </button>
        </div>
 
        {loading ? (
          <p style={styles.centerText}>{t("common.loading")}</p>
        ) : error ? (
          <div style={styles.emptyBox}>
            <p>{error}</p>
            <button style={styles.addBtn} onClick={handleClose}>
              {t("common.back", "Back")}
            </button>
          </div>
        ) : cows.length === 0 ? (
          <div style={styles.emptyBox}>
            <p>{t("viewAllCows.empty")}</p>
            <button style={styles.addBtn} onClick={() => navigate("/add-cow")}>
              + {t("viewAllCows.addCow")}
            </button>
          </div>
        ) : (
          <div style={styles.list}>
            {cows.map((cow) => {
              const displayName = translatedNameMap.get(cow.cowName) || cow.cowName;
              return (
                <div key={cow._id} style={styles.card}>
                  <div style={styles.avatar}>
                    {getCowImageUrl(cow) && !brokenImages[cow._id] ? (
                      <img
                        src={getCowImageUrl(cow)}
                        alt={displayName}
                        style={styles.avatarImg}
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [cow._id]: true }))
                        }
                      />
                    ) : (
                      <div style={styles.avatarFallback}>
                        {cow.gender === "Female" ? "F" : "M"}
                      </div>
                    )}
                  </div>
 
                  <div>
                    <h3 style={styles.cowName}>{displayName}</h3>
                    <p style={styles.meta}>
                      {cow.gender} • {cow.ageYears}y {cow.ageMonths}m
                    </p>
                    <p style={styles.meta}>{t("cowDetails.milkProduction")}: {cow.milkProduction} L</p>
                  </div>
 
                  <button
                    style={styles.viewBtn}
                    onClick={() => navigate(`/cow/${cow._id}`)}
                  >
                    {t("viewAllCows.view")}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
 
const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "12px",
  },
  popup: {
    width: "100%",
    maxWidth: "720px",
    background: "var(--card)",
    borderRadius: "24px",
    padding: "18px",
    boxShadow: "0 18px 30px rgba(0,0,0,0.18)",
    border: "1px solid var(--app-border)",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    margin: 0,
  },
  closeBtn: {
    border: "none",
    background: "var(--surface-soft)",
    borderRadius: "12px",
    padding: "8px 10px",
    cursor: "pointer",
  },
  centerText: {
    textAlign: "center",
  },
  emptyBox: {
    textAlign: "center",
    padding: "24px",
    border: "1px dashed var(--muted-border)",
    borderRadius: "14px",
  },
  addBtn: {
    marginTop: "10px",
    padding: "10px 14px",
    borderRadius: "12px",
    border: "none",
    background: "var(--success)",
    color: "white",
    cursor: "pointer",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    marginTop: "14px",
  },
  card: {
    display: "grid",
    gridTemplateColumns: "auto 1fr auto",
    gap: "12px",
    padding: "12px",
    border: "1px solid var(--app-border)",
    borderRadius: "16px",
    alignItems: "center",
    background: "var(--background)",
  },
  avatar: {
    width: "62px",
    height: "62px",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "16px",
    border: "2px solid var(--success-border)",
  },
  avatarFallback: {
    width: "100%",
    height: "100%",
    borderRadius: "16px",
    display: "grid",
    placeItems: "center",
    background: "var(--surface-soft)",
    border: "1px solid var(--app-border)",
    fontWeight: "800",
  },
  cowName: {
    margin: "0 0 4px",
  },
  meta: {
    margin: 0,
    color: "var(--text-secondary)",
    fontSize: "14px",
  },
  viewBtn: {
    padding: "10px 12px",
    borderRadius: "12px",
    border: "none",
    background: "var(--success)",
    color: "white",
    cursor: "pointer",
    fontWeight: "700",
  },
};
 
