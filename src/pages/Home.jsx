import React, { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Bell,
  Menu,
  Milk,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Syringe,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import HamburgerDrawer from "./HamburgerDrawer";
import { useLanguage } from "../context/useLanguage";

export default function Home({ setTheme }) {
  const reminderIntervalMs = 12 * 60 * 60 * 1000;
  const storedUser = localStorage.getItem("user");
  const parsedUser = storedUser ? JSON.parse(storedUser) : null;
  const [userName] = useState(parsedUser?.name || "");
  const [user] = useState(parsedUser);
  const [cows, setCows] = useState([]);
  const [selectedCow, setSelectedCow] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showNotificationSheet, setShowNotificationSheet] = useState(false);
  // Filter: "all" | "pending" | "upcoming"
  const [notifFilter, setNotifFilter] = useState("all");
  const { t, translateCowName } = useLanguage();
  const formatCowName = (name) => translateCowName(name);

  const navigate = useNavigate();

  useEffect(() => {
    if (parsedUser?._id) {
      fetch(`http://localhost:5000/api/cow/user/${parsedUser._id}`)
        .then((res) => res.json())
        .then((data) => {
          const allCows = Array.isArray(data) ? data : [];
          setCows(allCows);
          setSelectedCow(null);
        })
        .catch(() => {
          setCows([]);
          setSelectedCow(null);
        });
    }
  }, [parsedUser?._id]);

  const totalCows = cows.length;
  const vaccinatedCount = cows.reduce(
    (sum, cow) => sum + Number(cow.vaccinationsDone || 0),
    0,
  );
  const pendingVaccines = cows.reduce(
    (sum, cow) => sum + Number(cow.vaccinationsPending || 0),
    0,
  );
  const femaleCows = cows.filter((cow) => cow.gender === "Female").length;
  const weeklyScans = selectedCow ? 1 : 0;
  const healthScore = Math.max(72, Math.min(96, 82 + totalCows * 2));

  // ─── UPDATED: build notifications with pending/upcoming classification ───────
  // Only include cows where vaccinationsPending > 0 OR upcomingVaccinationDate exists
  // Exclude cows where ALL vaccinations are completed (pending === 0 AND no upcoming date)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const vaccinationNotifications = cows
    .map((cow) => {
      const pendingCount = Number(cow.vaccinationsPending || 0);

      // Pending vaccination date
      const pendingRawDate = cow.pendingVaccinationDate
        ? new Date(cow.pendingVaccinationDate)
        : null;
      const pendingDateValid =
        pendingRawDate && !Number.isNaN(pendingRawDate.getTime());

      // Upcoming vaccination date (a separate field for scheduled future vaccines)
      // Falls back to pendingVaccinationDate if no separate upcoming field
      const upcomingRawDate = cow.upcomingVaccinationDate
        ? new Date(cow.upcomingVaccinationDate)
        : null;
      const upcomingDateValid =
        upcomingRawDate && !Number.isNaN(upcomingRawDate.getTime());

      // Determine type:
      // "pending" → vaccinationsPending > 0
      // "upcoming" → vaccinationsPending === 0 but upcomingVaccinationDate is set in the future
      // Skip entirely if pending === 0 and no upcoming date (i.e. vaccination completed)
      const hasPending = pendingCount > 0;
      const hasUpcoming =
        upcomingDateValid && upcomingRawDate >= today;

      if (!hasPending && !hasUpcoming) return null; // ← completed, skip

      const type = hasPending ? "pending" : "upcoming";

      // Choose which date/doctor to display
      const displayDate = hasPending
        ? pendingRawDate
        : upcomingRawDate;
      const displayDateValid = hasPending ? pendingDateValid : upcomingDateValid;

      return {
        id: cow._id,
        cowName: formatCowName(cow.cowName),
        pendingCount,
        type, // "pending" | "upcoming"
        doctorName:
          cow.pendingVaccinationDoctor || t("home.doctorNotAdded"),
        formattedDate: displayDateValid
          ? displayDate.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : t("home.dateNotAdded"),
        dayName: displayDateValid
          ? displayDate.toLocaleDateString("en-IN", { weekday: "long" })
          : t("home.scheduleSoon"),
        formattedTime: displayDateValid
          ? displayDate.toLocaleTimeString("en-IN", {
              hour: "numeric",
              minute: "2-digit",
            })
          : t("home.timeNotAdded"),
        rawDate: displayDate,
      };
    })
    .filter(Boolean) // remove nulls (completed cows)
    // ── Sort: pending FIRST, then upcoming; within each group sort by date asc
    .sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "pending" ? -1 : 1;
      }
      if (a.rawDate && b.rawDate) return a.rawDate - b.rawDate;
      return 0;
    });

  // ─── Filtered list for display based on active tab ───────────────────────────
  const filteredNotifications =
    notifFilter === "all"
      ? vaccinationNotifications
      : vaccinationNotifications.filter((n) => n.type === notifFilter);

  const pendingNotifCount = vaccinationNotifications.filter(
    (n) => n.type === "pending",
  ).length;
  const upcomingNotifCount = vaccinationNotifications.filter(
    (n) => n.type === "upcoming",
  ).length;

  useEffect(() => {
    if (!vaccinationNotifications.length) return;

    const now = Date.now();
    const shouldOpen = vaccinationNotifications.some((notification) => {
      const reminderKey = `vaccinationReminder:${notification.id}`;
      const lastShown = Number(localStorage.getItem(reminderKey) || 0);
      return !lastShown || now - lastShown >= reminderIntervalMs;
    });

    if (shouldOpen) {
      vaccinationNotifications.forEach((notification) => {
        localStorage.setItem(
          `vaccinationReminder:${notification.id}`,
          String(now),
        );
      });
      const timer = window.setTimeout(() => {
        setShowNotificationSheet(true);
      }, 0);

      return () => window.clearTimeout(timer);
    }
  }, [vaccinationNotifications, reminderIntervalMs]);

  const handleBellOpen = () => {
    const now = Date.now();
    vaccinationNotifications.forEach((notification) => {
      localStorage.setItem(
        `vaccinationReminder:${notification.id}`,
        String(now),
      );
    });
    setNotifFilter("all"); // reset filter when opening
    setShowNotificationSheet(true);
  };

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <div style={styles.heroGlow} />

        <div style={styles.topBar}>
          <button style={styles.iconBtn} onClick={() => setDrawerOpen(true)}>
            <Menu size={20} color="white" />
          </button>

          <div style={styles.brandWrap}>
            <div style={styles.brandBadge}>L</div>
            <div>
              <div style={styles.brandTitle}>LSDGuard</div>
              <div style={styles.brandSub}>{t("home.brandSub")}</div>
            </div>
          </div>

          <button style={styles.iconBtn} onClick={handleBellOpen}>
            <Bell size={18} color="white" />
            {vaccinationNotifications.length > 0 && (
              <span style={styles.notificationBadge}>
                {vaccinationNotifications.length}
              </span>
            )}
          </button>
        </div>

        <div style={styles.heroContent}>
          <div style={styles.welcomePill}>
            <Sparkles size={14} color="#166534" />
            <span>{t("home.welcomePill")}</span>
          </div>

          <h1 style={styles.heroTitle}>
            {t("home.welcomeBack")}
            {userName ? `, ${userName.split(" ")[0]}` : ""}
          </h1>

          <p style={styles.heroText}>{t("home.heroText")}</p>

          <div style={styles.heroMetrics}>
            <MiniMetric label={t("home.healthScore")} value={`${healthScore}%`} />
            <MiniMetric label={t("home.registeredCows")} value={String(totalCows)} />
            <MiniMetric label={t("home.femaleCows")} value={String(femaleCows)} />
          </div>
        </div>
      </div>

      <div style={styles.body}>
        <div style={styles.spotlightCard}>
          <div>
            <div style={styles.sectionEyebrow}>{t("home.dailySpotlight")}</div>
            <div style={styles.spotlightTitle}>{t("home.stableToday")}</div>
            <div style={styles.spotlightText}>
              {totalCows > 0
                ? `${vaccinatedCount} ${t("home.vaccinationTracked")}`
                : t("home.addFirstCow")}
            </div>
          </div>

          <div style={styles.scoreRing}>
            <div style={styles.scoreInner}>
              <span style={styles.scoreValue}>{healthScore}</span>
              <span style={styles.scoreLabel}>{t("home.score")}</span>
            </div>
          </div>
        </div>

        <div style={styles.statsGrid}>
          <StatCard
            icon={<ScanLine size={18} color="#166534" />}
            title={t("home.weeklyScans")}
            value={String(weeklyScans)}
            subtext={t("home.latestActivity")}
          />
          <StatCard
            icon={<Syringe size={18} color="#166534" />}
            title={t("home.vaccinations")}
            value={String(vaccinatedCount)}
            subtext={t("home.completedShots")}
          />
          <StatCard
            icon={<AlertCircle size={18} color="#92400e" />}
            title={t("home.pending")}
            value={String(pendingVaccines)}
            subtext={t("home.needAttention")}
            tone="warm"
          />
        </div>

        <div style={styles.card}>
          <div style={styles.sectionHeader}>
            <div>
              <div style={styles.sectionEyebrow}>{t("home.healthOverview")}</div>
              <h3 style={styles.sectionTitle}>{t("home.selectCowTitle")}</h3>
            </div>
            <Activity size={18} color="#2f855a" />
          </div>

          <select
            style={styles.dropdown}
            value={selectedCow?._id || ""}
            onChange={(e) => {
              const cow = cows.find((item) => item._id === e.target.value);
              setSelectedCow(cow || null);
            }}
          >
            <option value="">{t("home.selectCow")}</option>
            {cows.map((cow) => (
              <option key={cow._id} value={cow._id}>
                {formatCowName(cow.cowName)}
              </option>
            ))}
          </select>

          {selectedCow ? (
            <div style={styles.profileCard}>
              <div style={styles.profileTop}>
                <img
                  src={`http://localhost:5000/uploads/${selectedCow?.photo || "default.jpg"}`}
                  alt="cow"
                  style={styles.cowAvatar}
                />

                <div style={{ flex: 1 }}>
                  <div style={styles.cowNameRow}>
                    <h3 style={styles.cowTitle}>
                      {formatCowName(selectedCow.cowName)}
                    </h3>
                    <span style={styles.healthBadge}>
                      <ShieldCheck size={12} />
                      {t("home.stable")}
                    </span>
                  </div>

                  <p style={styles.cowSubtitle}>
                    {selectedCow.gender} • {selectedCow.ageYears}y{" "}
                    {selectedCow.ageMonths}m
                  </p>

                  <div style={styles.ownerLine}>
                    {t("home.managedBy")}{" "}
                    {selectedCow.ownerName || userName || "Farmer"}
                  </div>
                </div>
              </div>

              <div style={styles.metricsRow}>
                <InfoMetric
                  icon={<Milk size={16} color="#166534" />}
                  label={t("home.milkPerDay")}
                  value={`${selectedCow.milkProduction || 0} L`}
                />
                <InfoMetric
                  icon={<Syringe size={16} color="#166534" />}
                  label={t("home.vaccinated")}
                  value={String(selectedCow.vaccinationsDone || 0)}
                />
                <InfoMetric
                  icon={<AlertCircle size={16} color="#92400e" />}
                  label={t("home.pending")}
                  value={String(selectedCow.vaccinationsPending || 0)}
                  warm
                />
              </div>

              <div style={styles.timelineCard}>
                <div style={styles.timelineTitle}>{t("home.careTimeline")}</div>
                <div style={styles.timelineRow}>
                  <span>{t("home.dateOfBirth")}</span>
                  <strong>
                    {selectedCow?.dateOfBirth
                      ? new Date(selectedCow.dateOfBirth).toLocaleDateString()
                      : t("home.na")}
                  </strong>
                </div>
                <div style={styles.timelineRow}>
                  <span>{t("home.addedOn")}</span>
                  <strong>
                    {selectedCow?.createdAt
                      ? new Date(selectedCow.createdAt).toLocaleDateString()
                      : t("home.na")}
                  </strong>
                </div>
                <div style={styles.timelineRow}>
                  <span>{t("home.lastUpdated")}</span>
                  <strong>
                    {selectedCow?.updatedAt
                      ? new Date(selectedCow.updatedAt).toLocaleDateString()
                      : t("home.na")}
                  </strong>
                </div>
              </div>
            </div>
          ) : (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>+</div>
              <div style={styles.emptyTitle}>{t("home.noCowSelected")}</div>
              <div style={styles.emptyText}>{t("home.noCowSelectedText")}</div>
            </div>
          )}

          <div style={styles.actionRow}>
            <button style={styles.primaryBtn} onClick={() => navigate("/add-cow")}>
              {t("home.addNewCow")}
              <ArrowRight size={16} />
            </button>

            <button
              style={styles.secondaryBtn}
              onClick={() => navigate("/cows")}
            >
              {t("home.viewAllCows")}
            </button>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.sectionHeader}>
            <div>
              <div style={styles.sectionEyebrow}>{t("home.weeklyActivity")}</div>
              <h3 style={styles.sectionTitle}>{t("home.weeklyRhythm")}</h3>
            </div>
          </div>

          <div style={styles.activityChart}>
            {[
              { day: "Mon", value: 52 },
              { day: "Tue", value: 68 },
              { day: "Wed", value: 40 },
              { day: "Thu", value: 76 },
              { day: "Fri", value: 62 },
              { day: "Sat", value: 88 },
              { day: "Sun", value: 58 },
            ].map((item) => (
              <div key={item.day} style={styles.barColumn}>
                <div style={{ ...styles.barTrack }}>
                  <div style={{ ...styles.barFill, height: `${item.value}%` }} />
                </div>
                <span style={styles.barLabel}>{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.alertCard}>
          <div style={styles.alertHeader}>
            <div style={styles.alertIconWrap}>
              <AlertCircle size={18} color="#8a4b12" />
            </div>
            <div>
              <div style={styles.alertTitle}>{t("home.outbreakTitle")}</div>
              <div style={styles.alertText}>{t("home.outbreakText")}</div>
            </div>
          </div>

          <button style={styles.alertBtn}>{t("home.outbreakBtn")}</button>
        </div>

        <div style={styles.quickActions}>
          <div style={styles.quickTitle}>{t("home.quickActions")}</div>

          <button
            style={{
              ...styles.actionBtn,
              opacity: selectedCow ? 1 : 0.55,
              cursor: selectedCow ? "pointer" : "not-allowed",
            }}
            disabled={!selectedCow}
            onClick={() => {
              if (selectedCow) {
                navigate(`/scan/${selectedCow._id}`);
              }
            }}
          >
            <ScanLine size={18} />
            {t("home.startNewScan")}
          </button>

          <button
            style={styles.actionBtn}
            onClick={() => navigate("/edit-profile")}
          >
            <Sparkles size={18} />
            {t("home.viewPastHistory")}
          </button>
        </div>

        <p style={styles.footerText}>{t("home.footerText")}</p>
      </div>

      {/* ─── NOTIFICATION SHEET ──────────────────────────────────────────────── */}
      {showNotificationSheet && (
        <div style={styles.notificationOverlay}>
          <div style={styles.notificationSheet}>
            <div style={styles.notificationHead}>
              <div>
                <div style={styles.sectionEyebrow}>
                  {t("home.bellNotifications")}
                </div>
                <h3 style={styles.notificationTitle}>
                  {t("home.pendingReminders")}
                </h3>
              </div>
              <button
                type="button"
                style={styles.notificationClose}
                onClick={() => setShowNotificationSheet(false)}
              >
                ×
              </button>
            </div>

            {/* ── Summary counts row ─────────────────────────────────────── */}
            <div style={styles.notifSummaryRow}>
              <div style={styles.notifSummaryChip}>
                <span style={styles.notifSummaryDot("pending")} />
                <span>
                  {pendingNotifCount} {t("home.pendingCountSuffix")}
                </span>
              </div>
              <div style={styles.notifSummaryChip}>
                <span style={styles.notifSummaryDot("upcoming")} />
                <span>
                  {upcomingNotifCount} {t("home.upcomingCountSuffix") || "Upcoming"}
                </span>
              </div>
            </div>

            {/* ── Filter tabs ────────────────────────────────────────────── */}
            <div style={styles.filterTabRow}>
              {[
                { key: "all", label: `All (${vaccinationNotifications.length})` },
                {
                  key: "pending",
                  label: `⚠ Pending (${pendingNotifCount})`,
                },
                {
                  key: "upcoming",
                  label: `🗓 Upcoming (${upcomingNotifCount})`,
                },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  style={{
                    ...styles.filterTab,
                    ...(notifFilter === tab.key ? styles.filterTabActive : {}),
                  }}
                  onClick={() => setNotifFilter(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ── Notification list ──────────────────────────────────────── */}
            {filteredNotifications.length > 0 ? (
              <div style={styles.notificationList}>
                {filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    style={{
                      ...styles.notificationCard,
                      ...(notification.type === "pending"
                        ? styles.notificationCardPending
                        : styles.notificationCardUpcoming),
                    }}
                  >
                    <div style={styles.notificationCardTop}>
                      <div style={styles.notificationCow}>
                        {notification.cowName}
                      </div>
                      <div
                        style={{
                          ...styles.notificationTypeBadge,
                          ...(notification.type === "pending"
                            ? styles.typeBadgePending
                            : styles.typeBadgeUpcoming),
                        }}
                      >
                        {notification.type === "pending" ? "⚠ Pending" : "🗓 Upcoming"}
                      </div>
                    </div>

                    {/* Show pending count only if pending > 0 */}
                    {notification.pendingCount > 0 && (
                      <div style={styles.notificationPendingCount}>
                        {notification.pendingCount}{" "}
                        {t("home.pendingCountSuffix")}
                      </div>
                    )}

                    <div style={styles.notificationMetaRow}>
                      <div style={styles.notificationMetaChip}>
                        {notification.dayName}
                      </div>
                      <div style={styles.notificationMetaChip}>
                        {notification.formattedDate}
                      </div>
                      <div style={styles.notificationMetaChip}>
                        {notification.formattedTime}
                      </div>
                    </div>
                    <div style={styles.notificationLine}>
                      {t("home.dueFor")} {notification.cowName}
                    </div>
                    <div style={styles.notificationLine}>
                      {t("home.doctor")}: {notification.doctorName}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={styles.notificationEmpty}>
                {notifFilter === "pending"
                  ? "✅ No pending vaccinations"
                  : notifFilter === "upcoming"
                    ? "No upcoming vaccinations scheduled"
                    : t("home.noPendingNow")}
              </div>
            )}
          </div>
        </div>
      )}

      <HamburgerDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        userName={userName}
        user={user}
        setTheme={setTheme}
      />
    </div>
  );
}

function MiniMetric({ label, value }) {
  return (
    <div style={styles.miniMetric}>
      <div style={styles.miniMetricValue}>{value}</div>
      <div style={styles.miniMetricLabel}>{label}</div>
    </div>
  );
}

function StatCard({ icon, title, value, subtext, tone }) {
  return (
    <div
      style={{
        ...styles.statCard,
        ...(tone === "warm" ? styles.statCardWarm : null),
      }}
    >
      <div style={styles.statIcon}>{icon}</div>
      <div style={styles.statValue}>{value}</div>
      <div style={styles.statTitle}>{title}</div>
      <div style={styles.statSubtext}>{subtext}</div>
    </div>
  );
}

function InfoMetric({ icon, label, value, warm }) {
  return (
    <div
      style={{
        ...styles.infoMetric,
        ...(warm ? styles.infoMetricWarm : null),
      }}
    >
      <div style={styles.infoMetricTop}>
        {icon}
        <span style={styles.infoMetricLabel}>{label}</span>
      </div>
      <div style={styles.infoMetricValue}>{value}</div>
    </div>
  );
}

const styles = {
  container: {
    position: "relative",
    minHeight: "100vh",
    overflowY: "auto",
    background: "var(--background)",
    color: "var(--text)",
    fontFamily: "Georgia, 'Times New Roman', serif",
  },

  hero: {
    position: "relative",
    overflow: "hidden",
    padding: "18px 18px 22px",
    background:
      "linear-gradient(180deg, #1f8b4c 0%, #2ea25d 48%, #65be7e 100%)",
    borderBottomLeftRadius: "28px",
    borderBottomRightRadius: "28px",
    boxShadow: "0 14px 32px rgba(26, 90, 52, 0.18)",
  },

  heroGlow: {
    position: "absolute",
    width: "220px",
    height: "220px",
    right: "-70px",
    top: "-80px",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.16)",
    filter: "blur(4px)",
  },

  topBar: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  iconBtn: {
    position: "relative",
    width: "40px",
    height: "40px",
    borderRadius: "14px",
    border: "1px solid rgba(255,255,255,0.18)",
    background: "rgba(255,255,255,0.12)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    backdropFilter: "blur(8px)",
  },

  notificationBadge: {
    position: "absolute",
    top: "-4px",
    right: "-4px",
    minWidth: "18px",
    height: "18px",
    borderRadius: "999px",
    background: "#fee2e2",
    color: "#b91c1c",
    fontSize: "10px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 5px",
    border: "1px solid rgba(255,255,255,0.55)",
  },

  brandWrap: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  brandBadge: {
    width: "38px",
    height: "38px",
    borderRadius: "14px",
    background: "rgba(255,255,255,0.18)",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "18px",
  },

  brandTitle: {
    color: "white",
    fontSize: "22px",
    fontWeight: "700",
  },

  brandSub: {
    color: "rgba(255,255,255,0.78)",
    fontSize: "12px",
  },

  heroContent: {
    position: "relative",
    zIndex: 1,
    marginTop: "18px",
  },

  welcomePill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    background: "#dff7e5",
    color: "#166534",
    padding: "8px 12px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "700",
  },

  heroTitle: {
    margin: "14px 0 8px",
    color: "white",
    fontSize: "28px",
    lineHeight: 1.15,
    fontWeight: "700",
  },

  heroText: {
    margin: 0,
    color: "rgba(255,255,255,0.88)",
    fontSize: "14px",
    lineHeight: 1.6,
  },

  heroMetrics: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "10px",
    marginTop: "18px",
  },

  miniMetric: {
    background: "rgba(255,255,255,0.14)",
    border: "1px solid rgba(255,255,255,0.14)",
    borderRadius: "18px",
    padding: "12px 10px",
    textAlign: "center",
    backdropFilter: "blur(8px)",
  },

  miniMetricValue: {
    color: "white",
    fontSize: "20px",
    fontWeight: "700",
    marginBottom: "4px",
  },

  miniMetricLabel: {
    color: "rgba(255,255,255,0.82)",
    fontSize: "11px",
    lineHeight: 1.3,
  },

  body: {
    padding: "16px",
  },

  spotlightCard: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    background: "linear-gradient(135deg, var(--card) 0%, var(--background) 100%)",
    borderRadius: "24px",
    padding: "18px",
    boxShadow: "0 12px 30px rgba(44, 95, 53, 0.08)",
    marginTop: "-24px",
    position: "relative",
    zIndex: 2,
    border: "1px solid rgba(47, 183, 101, 0.1)",
  },

  sectionEyebrow: {
    color: "#15803d",
    fontSize: "11px",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    fontWeight: "700",
  },

  spotlightTitle: {
    marginTop: "6px",
    color: "var(--text)",
    fontSize: "20px",
    fontWeight: "700",
    lineHeight: 1.2,
  },

  spotlightText: {
    marginTop: "8px",
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.5,
  },

  scoreRing: {
    minWidth: "92px",
    width: "92px",
    height: "92px",
    borderRadius: "50%",
    background:
      "conic-gradient(#2fb765 0deg, #2fb765 310deg, #d8efdd 310deg, #d8efdd 360deg)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "inset 0 0 0 8px rgba(255,255,255,0.4)",
  },

  scoreInner: {
    width: "68px",
    height: "68px",
    borderRadius: "50%",
    background: "var(--card)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  scoreValue: {
    fontSize: "20px",
    fontWeight: "700",
    color: "var(--text)",
    lineHeight: 1,
  },

  scoreLabel: {
    fontSize: "11px",
    color: "var(--text-secondary)",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "10px",
    marginTop: "14px",
  },

  statCard: {
    background: "var(--card)",
    borderRadius: "20px",
    padding: "16px 12px",
    textAlign: "center",
    boxShadow: "0 8px 22px rgba(35, 74, 42, 0.06)",
  },

  statCardWarm: {
    background: "linear-gradient(180deg, var(--warning-soft) 0%, var(--card) 100%)",
  },

  statIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "12px",
    margin: "0 auto 10px",
    background: "var(--success-soft)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  statValue: {
    fontSize: "22px",
    fontWeight: "700",
    color: "var(--text)",
    lineHeight: 1,
  },

  statTitle: {
    marginTop: "8px",
    fontSize: "12px",
    fontWeight: "700",
    color: "var(--text)",
  },

  statSubtext: {
    marginTop: "4px",
    fontSize: "11px",
    color: "#6b7280",
  },

  card: {
    background: "var(--card)",
    padding: "18px",
    borderRadius: "24px",
    marginTop: "14px",
    boxShadow: "0 12px 28px rgba(35, 74, 42, 0.07)",
    border: "1px solid rgba(47, 183, 101, 0.08)",
  },

  sectionHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "10px",
    marginBottom: "12px",
  },

  sectionTitle: {
    margin: "5px 0 0",
    color: "var(--text)",
    fontSize: "18px",
    fontWeight: "700",
  },

  dropdown: {
    width: "100%",
    padding: "13px 14px",
    borderRadius: "14px",
    background: "var(--input)",
    border: "1px solid var(--app-border)",
    fontSize: "14px",
    color: "var(--text)",
    outline: "none",
  },

  profileCard: {
    marginTop: "16px",
  },

  profileTop: {
    display: "flex",
    gap: "14px",
    alignItems: "center",
  },

  cowAvatar: {
    width: "76px",
    height: "76px",
    borderRadius: "24px",
    objectFit: "cover",
    border: "3px solid #cbefcf",
    boxShadow: "0 8px 20px rgba(47, 183, 101, 0.16)",
  },

  cowNameRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },

  cowTitle: {
    margin: 0,
    fontSize: "22px",
    color: "var(--text)",
  },

  cowSubtitle: {
    margin: "6px 0 0",
    color: "var(--text-secondary)",
    fontSize: "13px",
  },

  ownerLine: {
    marginTop: "8px",
    color: "#2f855a",
    fontSize: "13px",
    fontWeight: "600",
  },

  healthBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    background: "var(--success-soft)",
    color: "var(--success-text)",
    padding: "5px 10px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "700",
  },

  metricsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "10px",
    marginTop: "16px",
  },

  infoMetric: {
    background: "var(--surface-soft)",
    borderRadius: "18px",
    padding: "14px",
    border: "1px solid var(--success-border)",
  },

  infoMetricWarm: {
    background: "var(--warning-soft)",
    border: "1px solid var(--warning-border)",
  },

  infoMetricTop: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },

  infoMetricLabel: {
    fontSize: "11px",
    color: "var(--text-secondary)",
    fontWeight: "700",
  },

  infoMetricValue: {
    marginTop: "10px",
    color: "var(--text)",
    fontSize: "20px",
    fontWeight: "700",
  },

  timelineCard: {
    marginTop: "16px",
    background: "linear-gradient(180deg, var(--card) 0%, var(--background) 100%)",
    borderRadius: "18px",
    padding: "16px",
    border: "1px solid var(--success-border)",
  },

  timelineTitle: {
    color: "var(--text)",
    fontSize: "14px",
    fontWeight: "700",
    marginBottom: "10px",
  },

  timelineRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    padding: "10px 0",
    fontSize: "13px",
    color: "var(--text-secondary)",
    borderBottom: "1px dashed var(--muted-border)",
  },

  emptyState: {
    marginTop: "16px",
    padding: "20px",
    borderRadius: "18px",
    background: "var(--background)",
    textAlign: "center",
    border: "1px dashed var(--success-border)",
  },

  emptyIcon: {
    width: "52px",
    height: "52px",
    borderRadius: "18px",
    margin: "0 auto 12px",
    background: "var(--success-soft-2)",
    color: "var(--success-text)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "28px",
    fontWeight: "700",
  },

  emptyTitle: {
    color: "var(--text)",
    fontSize: "16px",
    fontWeight: "700",
  },

  emptyText: {
    marginTop: "8px",
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.5,
  },

  actionRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginTop: "16px",
  },

  primaryBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "14px 12px",
    borderRadius: "16px",
    border: "none",
    background: "linear-gradient(135deg, #219653 0%, #34b566 100%)",
    color: "white",
    fontWeight: "700",
    fontSize: "14px",
    boxShadow: "0 10px 18px rgba(47, 183, 101, 0.24)",
  },

  secondaryBtn: {
    padding: "14px 12px",
    borderRadius: "16px",
    border: "1px solid var(--success-border)",
    background: "var(--background)",
    color: "var(--text)",
    fontWeight: "700",
    fontSize: "14px",
  },

  activityChart: {
    height: "170px",
    background: "linear-gradient(180deg, var(--card) 0%, var(--background) 100%)",
    borderRadius: "20px",
    padding: "16px 12px 12px",
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    gap: "10px",
    alignItems: "end",
  },

  barColumn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
    height: "100%",
  },

  barTrack: {
    width: "100%",
    height: "120px",
    maxWidth: "22px",
    background: "var(--surface-strong)",
    borderRadius: "999px",
    display: "flex",
    alignItems: "flex-end",
    overflow: "hidden",
  },

  barFill: {
    width: "100%",
    background: "linear-gradient(180deg, #70cf88 0%, #239754 100%)",
    borderRadius: "999px",
  },

  barLabel: {
    fontSize: "11px",
    color: "var(--text-secondary)",
    fontWeight: "700",
  },

  alertCard: {
    marginTop: "14px",
    background: "linear-gradient(135deg, var(--warning-soft) 0%, var(--card) 100%)",
    borderRadius: "24px",
    padding: "18px",
    border: "1px solid var(--warning-border)",
    boxShadow: "0 10px 22px rgba(145, 102, 34, 0.08)",
  },

  alertHeader: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
  },

  alertIconWrap: {
    width: "40px",
    height: "40px",
    borderRadius: "14px",
    background: "var(--warning-soft-2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  alertTitle: {
    color: "var(--warning-text)",
    fontSize: "16px",
    fontWeight: "700",
  },

  alertText: {
    marginTop: "4px",
    color: "var(--warning-text)",
    fontSize: "13px",
    lineHeight: 1.5,
  },

  alertBtn: {
    width: "100%",
    marginTop: "14px",
    padding: "13px",
    borderRadius: "14px",
    border: "none",
    background: "var(--warning-soft-2)",
    color: "var(--warning-text)",
    fontWeight: "700",
    fontSize: "14px",
  },

  quickActions: {
    marginTop: "14px",
    background: "linear-gradient(180deg, #1f8d4d 0%, #1d7a43 100%)",
    padding: "18px",
    borderRadius: "24px",
    boxShadow: "0 14px 26px rgba(29, 122, 67, 0.2)",
  },

  quickTitle: {
    color: "white",
    fontSize: "18px",
    fontWeight: "700",
    marginBottom: "12px",
  },

  actionBtn: {
    width: "100%",
    padding: "15px 14px",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.14)",
    marginTop: "10px",
    fontSize: "15px",
    fontWeight: "700",
    background: "rgba(255,255,255,0.12)",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    backdropFilter: "blur(8px)",
  },

  footerText: {
    textAlign: "center",
    margin: "18px 0 8px",
    color: "var(--text-secondary)",
    fontSize: "13px",
  },

  notificationOverlay: {
    position: "absolute",
    inset: 0,
    background: "var(--overlay)",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    padding: "16px",
    zIndex: 30,
  },

  notificationSheet: {
    width: "100%",
    borderRadius: "26px 26px 20px 20px",
    background: "linear-gradient(180deg, var(--card) 0%, var(--background) 100%)",
    padding: "18px",
    boxShadow: "0 20px 50px rgba(17, 48, 28, 0.24)",
    border: "1px solid rgba(47, 183, 101, 0.12)",
    maxHeight: "80vh",
    overflowY: "auto",
  },

  notificationHead: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "12px",
  },

  notificationTitle: {
    margin: "5px 0 0",
    color: "var(--text)",
    fontSize: "20px",
    fontWeight: "700",
  },

  notificationClose: {
    width: "36px",
    height: "36px",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    background: "var(--input)",
    color: "var(--text)",
    fontSize: "24px",
    lineHeight: 1,
    padding: 0,
  },

  // ── Summary row ──────────────────────────────────────────────────────────────
  notifSummaryRow: {
    display: "flex",
    gap: "10px",
    marginTop: "12px",
  },

  notifSummaryChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "999px",
    background: "var(--surface-soft)",
    border: "1px solid var(--app-border)",
    fontSize: "12px",
    fontWeight: "700",
    color: "var(--text)",
  },

  notifSummaryDot: (type) => ({
    display: "inline-block",
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: type === "pending" ? "#f59e0b" : "#3b82f6",
  }),

  // ── Filter tabs ──────────────────────────────────────────────────────────────
  filterTabRow: {
    display: "flex",
    gap: "8px",
    marginTop: "14px",
    overflowX: "auto",
  },

  filterTab: {
    flexShrink: 0,
    padding: "8px 14px",
    borderRadius: "999px",
    border: "1px solid var(--app-border)",
    background: "var(--input)",
    color: "var(--text-secondary)",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },

  filterTabActive: {
    background: "linear-gradient(135deg, #219653 0%, #34b566 100%)",
    color: "white",
    border: "1px solid transparent",
  },

  // ── Notification list ────────────────────────────────────────────────────────
  notificationList: {
    marginTop: "16px",
    display: "grid",
    gap: "12px",
  },

  notificationCard: {
    borderRadius: "18px",
    padding: "14px",
    background: "var(--card)",
    border: "1px solid var(--app-border)",
  },

  notificationCardPending: {
    borderLeft: "4px solid #f59e0b",
    background: "linear-gradient(135deg, rgba(251,191,36,0.06) 0%, var(--card) 100%)",
  },

  notificationCardUpcoming: {
    borderLeft: "4px solid #3b82f6",
    background: "linear-gradient(135deg, rgba(59,130,246,0.06) 0%, var(--card) 100%)",
  },

  notificationCardTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    marginBottom: "8px",
  },

  notificationCow: {
    color: "var(--text)",
    fontSize: "16px",
    fontWeight: "700",
  },

  notificationTypeBadge: {
    padding: "5px 9px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },

  typeBadgePending: {
    background: "rgba(251,191,36,0.15)",
    color: "#92400e",
  },

  typeBadgeUpcoming: {
    background: "rgba(59,130,246,0.12)",
    color: "#1d4ed8",
  },

  notificationPendingCount: {
    display: "inline-block",
    marginBottom: "8px",
    padding: "4px 9px",
    borderRadius: "999px",
    background: "var(--warning-soft-2)",
    color: "var(--warning-text)",
    fontSize: "11px",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },

  notificationMetaRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginBottom: "10px",
  },

  notificationMetaChip: {
    padding: "6px 10px",
    borderRadius: "999px",
    background: "var(--surface-soft-2)",
    border: "1px solid var(--success-border)",
    color: "var(--text)",
    fontSize: "11px",
    fontWeight: "700",
  },

  notificationLine: {
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.5,
  },

  notificationEmpty: {
    marginTop: "16px",
    padding: "16px",
    borderRadius: "16px",
    background: "var(--background)",
    color: "var(--text-secondary)",
    textAlign: "center",
    fontSize: "14px",
  },
};