import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowLeft, CalendarDays, CheckCircle2, Clock3, Syringe } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { apiBase } from "../utils/api";
import { getCowImageUrl } from "../utils/image";

export default function VaccinationTracker() {
  const navigate = useNavigate();
  const { t, translateCowName } = useLanguage();
  const formatCowName = (name) => translateCowName(name);
  const [cows, setCows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [savingCowId, setSavingCowId] = useState("");
  const [scheduleDrafts, setScheduleDrafts] = useState({});
  const filters = [
    { key: "all", label: t("tracker.all") },
    { key: "today", label: t("tracker.dueToday") },
    { key: "week", label: t("tracker.thisWeek") },
    { key: "overdue", label: t("tracker.overdue") },
    { key: "completed", label: t("tracker.completed") },
  ];

  useEffect(() => {
    loadCows();
  }, []);

  const loadCows = async () => {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user?._id) {
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${apiBase}/cow/user/${user._id}`);
      const data = await res.json();
      const nextCows = Array.isArray(data) ? data : [];

      setCows(nextCows);
      setScheduleDrafts(buildDrafts(nextCows));
    } catch (err) {
      console.error(err);
      setCows([]);
    } finally {
      setLoading(false);
    }
  };

  const trackerItems = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);
    const endOfWeek = new Date(startOfToday);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    return cows
      .map((cow) => {
        const slots = Array.isArray(cow.vaccinationSlots)
          ? cow.vaccinationSlots.filter((slot) => !slot?.completed)
          : [];
        const pendingCount = slots.length || Number(cow.vaccinationsPending || 0);
        const doneCount = Number(cow.vaccinationsDone || 0);
        const nextSlot = slots
          .map((slot) => ({
            ...slot,
            dueDate: slot?.date
              ? new Date(`${slot.date}T${slot.time || "00:00"}`)
              : null,
          }))
          .filter((slot) => slot.dueDate && !Number.isNaN(slot.dueDate.getTime()))
          .sort((a, b) => a.dueDate - b.dueDate)[0];
        const dueDate = nextSlot?.dueDate || (cow.pendingVaccinationDate ? new Date(cow.pendingVaccinationDate) : null);
        const hasValidDueDate = dueDate && !Number.isNaN(dueDate.getTime());
        const doctorName = nextSlot?.doctor || cow.pendingVaccinationDoctor || "";

        let status = "completed";

        if (pendingCount > 0) {
          if (hasValidDueDate && dueDate < startOfToday) {
            status = "overdue";
          } else if (hasValidDueDate && dueDate >= startOfToday && dueDate < endOfToday) {
            status = "today";
          } else if (hasValidDueDate && dueDate < endOfWeek) {
            status = "week";
          } else {
            status = "upcoming";
          }
        }

        return {
          ...cow,
          pendingCount,
          doneCount,
          nextSlot,
          dueDate,
          hasValidDueDate,
          doctorName,
          status,
        };
      })
      .sort((a, b) => {
        if (a.pendingCount > 0 && b.pendingCount === 0) return -1;
        if (a.pendingCount === 0 && b.pendingCount > 0) return 1;
        if (a.hasValidDueDate && b.hasValidDueDate) return a.dueDate - b.dueDate;
        if (a.hasValidDueDate) return -1;
        if (b.hasValidDueDate) return 1;
        return formatCowName(a.cowName).localeCompare(formatCowName(b.cowName));
      });
  }, [cows]);

  const summary = useMemo(() => {
    return trackerItems.reduce(
      (acc, item) => {
        acc.totalPending += item.pendingCount;
        acc.completed += item.doneCount;
        acc.today += item.status === "today" ? item.pendingCount : 0;
        acc.overdue += item.status === "overdue" ? item.pendingCount : 0;
        return acc;
      },
      { totalPending: 0, completed: 0, today: 0, overdue: 0 },
    );
  }, [trackerItems]);

  const filteredItems = useMemo(() => {
    switch (activeFilter) {
      case "today":
        return trackerItems.filter((item) => item.status === "today");
      case "week":
        return trackerItems.filter((item) => item.status === "week" || item.status === "today");
      case "overdue":
        return trackerItems.filter((item) => item.status === "overdue");
      case "completed":
        return trackerItems.filter((item) => item.pendingCount === 0 && item.doneCount > 0);
      default:
        return trackerItems;
    }
  }, [activeFilter, trackerItems]);

  const handleCompleteDose = async (cowId) => {
    setSavingCowId(cowId);

    try {
      const res = await fetch(`${apiBase}/cow/${cowId}/vaccination/complete`, {
        method: "PUT",
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to complete vaccination");
      }

      setCows((prev) => prev.map((cow) => (cow._id === cowId ? data : cow)));
      setScheduleDrafts((prev) => ({
        ...prev,
        [cowId]: {
          pendingVaccinationDate: toInputDateTime(data.pendingVaccinationDate),
          pendingVaccinationDoctor: data.pendingVaccinationDoctor || "",
          vaccinationsPending: String(data.vaccinationsPending || 0),
        },
      }));
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to complete vaccination");
    } finally {
      setSavingCowId("");
    }
  };

  const handleSaveSchedule = async (cowId) => {
    const draft = scheduleDrafts[cowId];

    if (!draft) return;

    const pendingCount = Math.max(0, Number(draft.vaccinationsPending || 0));

    if (pendingCount > 0 && !draft.pendingVaccinationDate) {
      alert("Please choose a vaccination date and time.");
      return;
    }

    if (pendingCount > 0 && !draft.pendingVaccinationDoctor.trim()) {
      alert("Please enter the doctor name.");
      return;
    }

    setSavingCowId(cowId);

    try {
      const res = await fetch(`${apiBase}/cow/${cowId}/vaccination/schedule`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vaccinationsPending: pendingCount,
          pendingVaccinationDate: draft.pendingVaccinationDate,
          pendingVaccinationDoctor: draft.pendingVaccinationDoctor,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to save vaccination reminder");
      }

      setCows((prev) => prev.map((cow) => (cow._id === cowId ? data : cow)));
      setScheduleDrafts((prev) => ({
        ...prev,
        [cowId]: {
          pendingVaccinationDate: toInputDateTime(data.pendingVaccinationDate),
          pendingVaccinationDoctor: data.pendingVaccinationDoctor || "",
          vaccinationsPending: String(data.vaccinationsPending || 0),
        },
      }));
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to save vaccination reminder");
    } finally {
      setSavingCowId("");
    }
  };

  const updateDraft = (cowId, key, value) => {
    setScheduleDrafts((prev) => ({
      ...prev,
      [cowId]: {
        ...prev[cowId],
        [key]: value,
      },
    }));
  };

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <button type="button" style={styles.backBtn} onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
        </button>

        <div>
          <div style={styles.eyebrow}>{t("tracker.eyebrow")}</div>
          <h2 style={styles.title}>{t("tracker.title")}</h2>
          <p style={styles.heroText}>{t("tracker.heroText")}</p>
        </div>
      </div>

      <div style={styles.body}>
        <div style={styles.summaryGrid}>
          <SummaryCard icon={<Clock3 size={18} />} label={t("tracker.pendingDoses")} value={summary.totalPending} />
          <SummaryCard icon={<CalendarDays size={18} />} label={t("tracker.dueToday")} value={summary.today} />
          <SummaryCard icon={<AlertCircle size={18} />} label={t("tracker.overdue")} value={summary.overdue} tone="warning" />
          <SummaryCard icon={<CheckCircle2 size={18} />} label={t("tracker.completed")} value={summary.completed} />
        </div>

        <div style={styles.filterWrap}>
          {filters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              style={activeFilter === filter.key ? styles.filterBtnActive : styles.filterBtn}
              onClick={() => setActiveFilter(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={styles.emptyCard}>{t("tracker.loading")}</div>
        ) : filteredItems.length === 0 ? (
          <div style={styles.emptyCard}>
            <div style={styles.emptyTitle}>{t("tracker.emptyTitle")}</div>
            <div style={styles.emptyText}>{t("tracker.emptyText")}</div>
          </div>
        ) : (
          filteredItems.map((item) => {
            const draft = scheduleDrafts[item._id] || {
              pendingVaccinationDate: "",
              pendingVaccinationDoctor: "",
              vaccinationsPending: String(item.pendingCount || 0),
            };

            return (
              <div key={item._id} style={styles.card}>
                <div style={styles.cardTop}>
                  <div style={styles.avatarWrap}>
                    {item.photo ? (
                      <img
                        src={getCowImageUrl(item)}
                        alt={formatCowName(item.cowName)}
                        style={styles.avatar}
                      />
                    ) : (
                    <div style={styles.avatarFallback}>
                      {formatCowName(item.cowName).charAt(0) || t("common.cowInitial")}
                    </div>
                    )}
                  </div>

                  <div style={styles.cardInfo}>
                    <div style={styles.nameRow}>
                      <h3 style={styles.cowName}>{formatCowName(item.cowName)}</h3>
                      <span style={getStatusBadgeStyle(item.status)}>
                        {statusLabel(item.status, t)}
                      </span>
                    </div>

                    <div style={styles.metaLine}>
                      {t("tracker.pending")}: {item.pendingCount} | {t("tracker.completedCount")}: {item.doneCount}
                    </div>
                    <div style={styles.metaLine}>
                      {item.hasValidDueDate
                        ? `${t("tracker.nextDose")}: ${formatDate(item.dueDate)} at ${formatTime(item.dueDate)}`
                        : item.pendingCount > 0
                          ? t("tracker.nextDoseMissing")
                          : t("tracker.allComplete")}
                    </div>
                    <div style={styles.metaLine}>
                      {t("tracker.doctor")}: {item.doctorName || t("tracker.doctorMissing")}
                    </div>
                  </div>
                </div>

                <div style={styles.cardMetrics}>
                  <MetricPill label={t("tracker.gender")} value={item.gender} />
                  <MetricPill label={t("tracker.age")} value={`${item.ageYears || 0}y ${item.ageMonths || 0}m`} />
                  <MetricPill label={t("tracker.milk")} value={`${item.milkProduction || 0} L/day`} />
                </div>

                <div style={styles.scheduleCard}>
                  <div style={styles.scheduleTitle}>{t("tracker.reminderSetup")}</div>

                  <div style={styles.formGrid}>
                    <div style={styles.inputGroup}>
                      <label style={styles.label}>{t("tracker.pendingDosesInput")}</label>
                      <input
                        type="number"
                        min="0"
                        value={draft.vaccinationsPending}
                        onChange={(e) => updateDraft(item._id, "vaccinationsPending", e.target.value)}
                        style={styles.input}
                      />
                    </div>

                    <div style={styles.inputGroup}>
                      <label style={styles.label}>{t("tracker.doctorName")}</label>
                      <input
                        type="text"
                        value={draft.pendingVaccinationDoctor}
                        onChange={(e) =>
                          updateDraft(item._id, "pendingVaccinationDoctor", e.target.value)
                        }
                        placeholder="e.g. Dr. Sharma"
                        style={styles.input}
                      />
                    </div>

                    <div style={{ ...styles.inputGroup, gridColumn: "1 / -1" }}>
                      <label style={styles.label}>{t("tracker.dateTime")}</label>
                      <input
                        type="datetime-local"
                        value={draft.pendingVaccinationDate}
                        onChange={(e) =>
                          updateDraft(item._id, "pendingVaccinationDate", e.target.value)
                        }
                        style={styles.input}
                      />
                    </div>
                  </div>

                  <div style={styles.actionRow}>
                    <button
                      type="button"
                      style={styles.secondaryBtn}
                      onClick={() => handleSaveSchedule(item._id)}
                      disabled={savingCowId === item._id}
                    >
                      {t("tracker.saveReminder")}
                    </button>

                    <button
                      type="button"
                      style={{
                        ...styles.primaryBtn,
                        ...(item.pendingCount <= 0 ? styles.disabledBtn : null),
                      }}
                      onClick={() => handleCompleteDose(item._id)}
                      disabled={item.pendingCount <= 0 || savingCowId === item._id}
                    >
                      <Syringe size={16} />
                      {t("tracker.markComplete")}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function SummaryCard({ icon, label, value, tone }) {
  return (
    <div style={tone === "warning" ? styles.summaryCardWarning : styles.summaryCard}>
      <div style={styles.summaryIcon}>{icon}</div>
      <div style={styles.summaryValue}>{value}</div>
      <div style={styles.summaryLabel}>{label}</div>
    </div>
  );
}

function MetricPill({ label, value }) {
  return (
    <div style={styles.metricPill}>
      <span style={styles.metricLabel}>{label}</span>
      <strong style={styles.metricValue}>{value}</strong>
    </div>
  );
}

function buildDrafts(cows) {
  return cows.reduce((acc, cow) => {
    acc[cow._id] = {
      pendingVaccinationDate: toInputDateTime(cow.pendingVaccinationDate),
      pendingVaccinationDoctor: cow.pendingVaccinationDoctor || "",
      vaccinationsPending: String(cow.vaccinationsPending || 0),
    };
    return acc;
  }, {});
}

function toInputDateTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const pad = (num) => String(num).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function statusLabel(status, t) {
  if (status === "overdue") return t("tracker.overdue");
  if (status === "today") return t("tracker.dueTodayBadge");
  if (status === "week") return t("tracker.thisWeek");
  if (status === "upcoming") return t("tracker.upcoming");
  return t("tracker.completedBadge");
}

function getStatusBadgeStyle(status) {
  if (status === "overdue") return styles.statusBadgeWarning;
  if (status === "completed") return styles.statusBadgeDone;
  return styles.statusBadge;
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
  },

  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "12px",
  },

  summaryCard: {
    background: "var(--card)",
    borderRadius: "22px",
    padding: "16px",
    border: "1px solid var(--app-border)",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
  },

  summaryCardWarning: {
    background: "linear-gradient(180deg, var(--warning-soft) 0%, var(--card) 100%)",
    borderRadius: "22px",
    padding: "16px",
    border: "1px solid var(--warning-border)",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
  },

  summaryIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "14px",
    background: "var(--success-soft)",
    color: "var(--success-text)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  summaryValue: {
    marginTop: "14px",
    fontSize: "28px",
    fontWeight: "700",
    color: "var(--text)",
  },

  summaryLabel: {
    marginTop: "6px",
    fontSize: "13px",
    color: "var(--text-secondary)",
  },

  filterWrap: {
    display: "flex",
    gap: "10px",
    overflowX: "auto",
    padding: "16px 0 8px",
  },

  filterBtn: {
    border: "1px solid var(--app-border)",
    background: "var(--card)",
    color: "var(--text-secondary)",
    padding: "11px 14px",
    borderRadius: "999px",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },

  filterBtnActive: {
    border: "1px solid transparent",
    background: "linear-gradient(135deg, #219653 0%, #34b566 100%)",
    color: "white",
    padding: "11px 14px",
    borderRadius: "999px",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },

  emptyCard: {
    background: "var(--card)",
    borderRadius: "24px",
    padding: "22px",
    border: "1px solid var(--app-border)",
    textAlign: "center",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
  },

  emptyTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "var(--text)",
  },

  emptyText: {
    marginTop: "8px",
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.6,
  },

  card: {
    marginTop: "14px",
    background: "var(--card)",
    borderRadius: "26px",
    padding: "18px",
    border: "1px solid var(--app-border)",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
  },

  cardTop: {
    display: "flex",
    gap: "14px",
    alignItems: "flex-start",
  },

  avatarWrap: {
    flexShrink: 0,
  },

  avatar: {
    width: "76px",
    height: "76px",
    borderRadius: "24px",
    objectFit: "cover",
  },

  avatarFallback: {
    width: "76px",
    height: "76px",
    borderRadius: "24px",
    background: "linear-gradient(135deg, var(--success-soft-2) 0%, var(--success-soft) 100%)",
    color: "var(--success-text)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "24px",
    fontWeight: "700",
  },

  cardInfo: {
    flex: 1,
  },

  nameRow: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
    alignItems: "center",
  },

  cowName: {
    margin: 0,
    fontSize: "22px",
    color: "var(--text)",
  },

  statusBadge: {
    padding: "6px 10px",
    borderRadius: "999px",
    background: "var(--success-soft)",
    color: "var(--success-text)",
    fontSize: "11px",
    fontWeight: "700",
  },

  statusBadgeWarning: {
    padding: "6px 10px",
    borderRadius: "999px",
    background: "var(--warning-soft-2)",
    color: "var(--warning-text)",
    fontSize: "11px",
    fontWeight: "700",
  },

  statusBadgeDone: {
    padding: "6px 10px",
    borderRadius: "999px",
    background: "var(--surface-soft)",
    color: "var(--text-secondary)",
    fontSize: "11px",
    fontWeight: "700",
  },

  metaLine: {
    marginTop: "6px",
    fontSize: "13px",
    lineHeight: 1.5,
    color: "var(--text-secondary)",
  },

  cardMetrics: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "10px",
    marginTop: "16px",
  },

  metricPill: {
    background: "var(--surface-soft)",
    border: "1px solid var(--success-border)",
    borderRadius: "18px",
    padding: "12px",
  },

  metricLabel: {
    display: "block",
    fontSize: "11px",
    color: "var(--text-secondary)",
    marginBottom: "6px",
  },

  metricValue: {
    color: "var(--text)",
    fontSize: "14px",
  },

  scheduleCard: {
    marginTop: "16px",
    padding: "16px",
    background: "linear-gradient(180deg, var(--card) 0%, var(--background) 100%)",
    borderRadius: "20px",
    border: "1px solid var(--app-border)",
  },

  scheduleTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "var(--text)",
    marginBottom: "12px",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },

  inputGroup: {
    display: "flex",
    flexDirection: "column",
  },

  label: {
    marginBottom: "8px",
    fontSize: "12px",
    fontWeight: "700",
    color: "var(--text-secondary)",
  },

  input: {
    width: "100%",
    padding: "13px 14px",
    borderRadius: "16px",
    border: "1px solid var(--app-border)",
    background: "var(--input)",
    color: "var(--text)",
    fontSize: "14px",
    outline: "none",
  },

  actionRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginTop: "14px",
  },

  primaryBtn: {
    border: "none",
    borderRadius: "16px",
    background: "linear-gradient(135deg, #219653 0%, #34b566 100%)",
    color: "white",
    fontWeight: "700",
    padding: "14px 12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },

  secondaryBtn: {
    border: "1px solid var(--app-border)",
    borderRadius: "16px",
    background: "var(--card)",
    color: "var(--text)",
    fontWeight: "700",
    padding: "14px 12px",
  },

  disabledBtn: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
};
