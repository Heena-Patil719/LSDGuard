import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { useTranslatedTexts } from "../hooks/useTranslatedText";
import { apiBase, getCowImageUrl } from "../utils/image";

export default function CowsPage() {
  const [cows, setCows] = useState([]);
  const [genderFilter, setGenderFilter] = useState("all");

  const navigate = useNavigate();
  const { t } = useLanguage();
  const translatedNames = useTranslatedTexts(cows.map((cow) => cow.cowName));
  const translatedNameMap = new Map(
    cows.map((cow, index) => [cow.cowName, translatedNames[index] || cow.cowName]),
  );

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);

      fetch(`${apiBase}/cow/user/${parsedUser._id}`)
        .then((res) => res.json())
        .then((data) => setCows(Array.isArray(data) ? data : []))
        .catch((err) => console.error("Fetch cows failed", err));
    }
  }, []);

  const totalCows = cows.length;
  const maleCount = cows.filter((c) => c.gender === "Male").length;
  const femaleCount = cows.filter((c) => c.gender === "Female").length;

  const filteredCows =
    genderFilter === "all" ? cows : cows.filter((c) => c.gender === genderFilter);

  const handleDelete = async (cowId, e) => {
    e.stopPropagation();

    const confirmDelete = window.confirm(t("cowsPage.confirmDelete"));
    if (!confirmDelete) return;

    try {
      const res = await fetch(`${apiBase}/cow/${cowId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setCows((prev) => prev.filter((cow) => cow._id !== cowId));
      } else {
        alert(t("cowsPage.deleteFailed"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <button onClick={() => navigate(-1)} style={styles.backBtn}>
          {"<-"}
        </button>

        <div>
          <div style={styles.eyebrow}>{t("cowsPage.eyebrow")}</div>
          <h2 style={styles.heroTitle}>{t("cowsPage.title")}</h2>
          <p style={styles.heroText}>{t("cowsPage.heroText")}</p>
        </div>

        <div style={styles.countRow}>
          <StatBadge label={t("common.total")} value={totalCows} />
          <StatBadge label={t("common.male")} value={maleCount} />
          <StatBadge label={t("common.female")} value={femaleCount} />
        </div>
      </div>

      <div style={styles.body}>
        <div style={styles.filterCard}>
          <div>
            <div style={styles.filterTitle}>{t("cowsPage.filterTitle")}</div>
            <div style={styles.filterText}>{t("cowsPage.filterText")}</div>
          </div>

          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            style={styles.select}
          >
            <option value="all">{t("cowsPage.allCows")}</option>
            <option value="Male">{t("common.male")}</option>
            <option value="Female">{t("common.female")}</option>
          </select>
        </div>

        <div style={styles.listWrap}>
          {filteredCows.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyTitle}>{t("cowsPage.emptyTitle")}</div>
              <div style={styles.emptyText}>{t("cowsPage.emptyText")}</div>
            </div>
          ) : (
            filteredCows.map((cow) => {
              const displayName = translatedNameMap.get(cow.cowName) || cow.cowName;
              const fallbackInitial = (displayName || t("common.cowInitial")).charAt(0);

              return (
                <div
                  key={cow._id}
                  onClick={() => navigate(`/cow/${cow._id}`)}
                  style={styles.card}
                >
                  <div style={styles.avatarWrap}>
                    {cow.photo ? (
                      <img
                        src={getCowImageUrl(cow)}
                        alt={displayName}
                        style={styles.avatar}
                      />
                    ) : (
                      <div style={styles.avatarFallback}>
                        {cow.gender === "Female" ? "F" : fallbackInitial}
                      </div>
                    )}
                  </div>

                  <div style={styles.cardInfo}>
                    <h3 style={styles.cowName}>{displayName}</h3>

                    <div style={styles.detailRow}>
                      <span style={styles.genderBadge}>
                        {cow.gender === "Female" ? t("common.female") : t("common.male")}
                      </span>
                      <p style={styles.metaText}>
                        {cow.ageYears} {t("cowCard.years")} {cow.ageMonths} {t("cowCard.months")}{" "}
                        {t("cowsPage.yearsOld")}
                      </p>
                    </div>
                  </div>

                  <div style={styles.cardActions}>
                    <button
                      onClick={(e) => handleDelete(cow._id, e)}
                      style={styles.deleteBtn}
                    >
                      {t("common.delete")}
                    </button>
                    <div style={styles.chevron}>{">"}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function StatBadge({ label, value }) {
  return (
    <div style={styles.statBadge}>
      <div style={styles.statValue}>{value}</div>
      <div style={styles.statLabel}>{label}</div>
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
    background: "linear-gradient(135deg, #218a4d 0%, #3ab96d 100%)",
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

  countRow: {
    display: "flex",
    gap: "10px",
    marginTop: "14px",
    flexWrap: "wrap",
  },

  body: {
    padding: "0 16px 24px",
  },

  filterCard: {
    background: "var(--card)",
    borderRadius: "24px",
    padding: "18px",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
    border: "1px solid var(--app-border)",
    marginBottom: "14px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
  },

  filterTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "var(--text)",
  },

  filterText: {
    marginTop: "6px",
    fontSize: "13px",
    color: "var(--text-secondary)",
  },

  select: {
    padding: "12px 14px",
    borderRadius: "14px",
    border: "1px solid var(--app-border)",
    background: "var(--input)",
    color: "var(--text)",
    minWidth: "140px",
  },

  listWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  emptyState: {
    background: "var(--card)",
    borderRadius: "24px",
    padding: "20px",
    textAlign: "center",
    color: "var(--text-secondary)",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
    border: "1px solid var(--app-border)",
  },

  emptyTitle: {
    fontSize: "18px",
    fontWeight: "700",
    marginBottom: "6px",
  },

  emptyText: {
    margin: 0,
    fontSize: "14px",
  },

  card: {
    display: "grid",
    gridTemplateColumns: "auto 1fr auto",
    gap: "14px",
    padding: "14px",
    background: "var(--card)",
    borderRadius: "22px",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
    border: "1px solid var(--app-border)",
    cursor: "pointer",
    alignItems: "center",
  },

  avatarWrap: {
    width: "62px",
    height: "62px",
  },

  avatar: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "18px",
    border: "3px solid var(--success-border)",
  },

  avatarFallback: {
    width: "100%",
    height: "100%",
    borderRadius: "18px",
    background: "var(--surface-soft)",
    display: "grid",
    placeItems: "center",
    fontWeight: "800",
    color: "var(--text)",
    border: "1px solid var(--app-border)",
  },

  cardInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },

  cowName: {
    margin: 0,
    fontSize: "18px",
  },

  detailRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  genderBadge: {
    padding: "6px 10px",
    background: "var(--surface-soft)",
    borderRadius: "12px",
    border: "1px solid var(--muted-border)",
    fontWeight: "700",
  },

  metaText: {
    margin: 0,
    color: "var(--text-secondary)",
    fontSize: "14px",
  },

  cardActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  deleteBtn: {
    border: "none",
    background: "var(--danger-soft)",
    color: "var(--danger-text)",
    borderRadius: "12px",
    padding: "10px 12px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },

  chevron: {
    fontSize: "24px",
    color: "var(--text-secondary)",
  },

  statBadge: {
    background: "rgba(255,255,255,0.14)",
    borderRadius: "16px",
    padding: "8px 10px",
    minWidth: "82px",
    textAlign: "center",
    border: "1px solid rgba(255,255,255,0.2)",
  },

  statValue: {
    fontSize: "18px",
    fontWeight: "800",
    margin: 0,
  },

  statLabel: {
    margin: 0,
    fontSize: "12px",
    opacity: 0.8,
  },
};
