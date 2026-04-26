import React, { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  Bell,
  Check,
  ChevronDown,
  Eye,
  List,
  Menu,
  Milk,
  Plus,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Syringe,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import HamburgerDrawer from "./HamburgerDrawer";
import { useLanguage } from "../context/useLanguage";
import { useRef } from "react";
import { useTranslatedTexts } from "../hooks/useTranslatedText";
import { getCow, getCowScans } from "../services/api";
import { apiBase, getCowImageUrl } from "../utils/image";
import { useResolvedImage } from "../hooks/useResolvedImage";

export default function Home({ setTheme }) {
  const storedUser = localStorage.getItem("user");
  const parsedUser = storedUser ? JSON.parse(storedUser) : null;
  const [user, setUser] = useState(parsedUser);
  const [cows, setCows] = useState([]);
  const [weeklyScans, setWeeklyScans] = useState(0);
  const [selectedCow, setSelectedCow] = useState(null);
  const [selectedCowScans, setSelectedCowScans] = useState([]);
  const [cowImageBroken, setCowImageBroken] = useState(false);
  const [activeWeeklyDay, setActiveWeeklyDay] = useState(null);
  const [showCowSelector, setShowCowSelector] = useState(false);
  const [cowDropdownOpen, setCowDropdownOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showNotificationSheet, setShowNotificationSheet] = useState(false);
  const [locationPrompted, setLocationPrompted] = useState(false);
  const [notifFilter, setNotifFilter] = useState("all");
  const { t } = useLanguage();
  const translatedNames = useTranslatedTexts(cows.map((cow) => cow.cowName));
  const translatedNameMap = new Map(
    cows.map((cow, index) => [cow.cowName, translatedNames[index] || cow.cowName]),
  );
  const formatCowName = (name) => translatedNameMap.get(name) || name || t("common.cow");
  const userName = user?.name || "";
  const selectedCowImageUrl = useResolvedImage(getCowImageUrl(selectedCow));

  const navigate = useNavigate();
  const notifRef = useRef(null);
  const cowSelectorRef = useRef(null);

  const resolveLocationLabel = async (latitude, longitude) => {
    const geoResponse = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
    );
    const geoData = await geoResponse.json();
    const address = geoData?.address || {};
    const area =
      address.suburb ||
      address.neighbourhood ||
      address.village ||
      address.town ||
      address.city ||
      "";
    const city = address.city || address.town || address.state_district || "";
    return [area, city].filter(Boolean).join(", ");
  };

  const saveUserLocation = async (nextLocation) => {
    if (!user?._id || !nextLocation) return;

    const formData = new FormData();
    formData.append("name", user.name || "");
    formData.append("mobile", user.mobile || "");
    formData.append("email", user.email || "");
    formData.append("location", nextLocation);
    formData.append("role", user.role || "Farmer");

    const response = await fetch(`${apiBase}/user/update/${user._id}`, {
      method: "PUT",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Location update failed");
    }

    const updatedUser = await response.json();
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  useEffect(() => {
    if (parsedUser?._id) {
      fetch(`${apiBase}/user/${parsedUser._id}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            setUser(data);
            localStorage.setItem("user", JSON.stringify(data));
          }
        })
        .catch(() => {});

      fetch(`${apiBase}/cow/user/${parsedUser._id}`)
        .then((res) => res.json())
        .then((data) => {
          const allCows = Array.isArray(data) ? data : [];
          setCows(allCows);
          setSelectedCow(null);
          setCowImageBroken(false);
          setShowCowSelector(false);
        })
        .catch(() => {
          setCows([]);
          setSelectedCow(null);
          setCowImageBroken(false);
          setShowCowSelector(false);
        });
    }
  }, [parsedUser?._id]);

  useEffect(() => {
    if (
      !user?._id ||
      user?.authProvider !== "google" ||
      user?.location ||
      locationPrompted
    ) {
      return;
    }

    setLocationPrompted(true);

    if (!navigator.geolocation) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const nextLocation = await resolveLocationLabel(latitude, longitude);

          if (!nextLocation) {
            return;
          }

          await saveUserLocation(nextLocation);
        } catch (error) {
          console.error("Location update failed:", error);
        }
      },
      (error) => {
        console.error("Location permission denied:", error);
      },
    );
  }, [locationPrompted, user]);

  useEffect(() => {
    setCowImageBroken(false);
  }, [selectedCow?._id]);

  useEffect(() => {
    if (!showCowSelector) {
      setCowDropdownOpen(false);
      return;
    }

    const handleOutsideClick = (event) => {
      if (!cowSelectorRef.current?.contains(event.target)) {
        setCowDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [showCowSelector]);

  const handleSelectedCowChange = async (cowId) => {
    if (!cowId) {
      setSelectedCow(null);
      setCowDropdownOpen(false);
      return;
    }

    const fallbackCow = cows.find((item) => item._id === cowId) || null;
    setSelectedCow(fallbackCow);
    setCowDropdownOpen(false);

    try {
      const freshCow = await getCow(cowId);
      setSelectedCow(freshCow);
      setCows((current) =>
        current.map((item) => (item._id === freshCow._id ? freshCow : item)),
      );
    } catch {
      setSelectedCow(fallbackCow);
    }
  };

  useEffect(() => {
    if (!selectedCow?._id) {
      setSelectedCowScans([]);
      return;
    }

    let cancelled = false;

    getCowScans(selectedCow._id)
      .then((data) => {
        if (!cancelled) {
          setSelectedCowScans(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSelectedCowScans([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCow?._id]);

  useEffect(() => {
    if (!cows.length) {
      setWeeklyScans(0);
      return;
    }

    let cancelled = false;

    Promise.all(
      cows.map((cow) =>
        getCowScans(cow._id).catch(() => []),
      ),
    )
      .then((scanGroups) => {
        if (cancelled) return;

        const allScans = scanGroups.flat();
        const currentWeekCount = allScans.filter((scan) =>
          isWithinCurrentWeek(scan?.createdAt),
        ).length;

        setWeeklyScans(currentWeekCount);
      })
      .catch(() => {
        if (!cancelled) {
          setWeeklyScans(0);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cows]);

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
  const healthScore = Math.max(72, Math.min(96, 82 + totalCows * 2));
  const selectedCowWeeklyActivity = selectedCow
    ? buildWeeklyActivity(selectedCow, selectedCowScans)
    : [];
  const highlightedWeeklyDay =
    selectedCowWeeklyActivity[activeWeeklyDay ?? (selectedCowWeeklyActivity.length - 1)] || null;
  const latestWeeklyScore = selectedCowWeeklyActivity.at(-1)?.value ?? null;
  const inspectActive = showCowSelector || Boolean(selectedCow);

  useEffect(() => {
    if (!selectedCowWeeklyActivity.length) {
      setActiveWeeklyDay(null);
      return;
    }

    setActiveWeeklyDay(selectedCowWeeklyActivity.length - 1);
  }, [selectedCow?._id, selectedCowWeeklyActivity.length]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const vaccinationNotifications = cows
    .map((cow) => {
      const pendingCount = Number(cow.vaccinationsPending || 0);

      const pendingRawDate = cow.pendingVaccinationDate
        ? new Date(cow.pendingVaccinationDate)
        : null;
      const pendingDateValid =
        pendingRawDate && !Number.isNaN(pendingRawDate.getTime());

      const upcomingRawDate = cow.upcomingVaccinationDate
        ? new Date(cow.upcomingVaccinationDate)
        : null;
      const upcomingDateValid =
        upcomingRawDate && !Number.isNaN(upcomingRawDate.getTime());

      const hasPending = pendingCount > 0;
      const hasUpcoming =
        upcomingDateValid && upcomingRawDate >= today;

      if (!hasPending && !hasUpcoming) return null;

      const type = hasPending ? "pending" : "upcoming";

      const displayDate = hasPending
        ? pendingRawDate
        : upcomingRawDate;
      const displayDateValid = hasPending ? pendingDateValid : upcomingDateValid;

      return {
        id: cow._id,
        cowName: formatCowName(cow.cowName),
        pendingCount,
        type,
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
    .filter(Boolean)
    .sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "pending" ? -1 : 1;
      }
      if (a.rawDate && b.rawDate) return a.rawDate - b.rawDate;
      return 0;
    });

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
    if (showNotificationSheet && notifRef.current) {
      notifRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [showNotificationSheet]);

  const handleBellOpen = () => {
    const now = Date.now();
    vaccinationNotifications.forEach((notification) => {
      localStorage.setItem(
        `vaccinationReminder:${notification.id}`,
        String(now),
      );
    });
    setNotifFilter("all");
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
            tone="mint"
          />
          <StatCard
            icon={<Syringe size={18} color="#166534" />}
            title={t("home.vaccinations")}
            value={String(vaccinatedCount)}
            subtext={t("home.completedShots")}
            tone="sage"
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

          <div style={styles.actionRow}>
            <button
              type="button"
              style={{
                ...styles.primaryBtn,
                ...(inspectActive ? styles.btnDisabled : null),
              }}
              disabled={inspectActive}
              onClick={() => {
                setShowCowSelector(false);
                setCowDropdownOpen(false);
                navigate("/add-cow");
              }}
            >
              <span style={styles.actionIconWrapPrimary}>
                <Plus size={16} />
              </span>
              <span style={styles.actionLabel}>{t("home.addNewCow")}</span>
            </button>

            <button
              type="button"
              style={{
                ...styles.secondaryBtn,
                ...styles.inspectBtn,
                ...(inspectActive ? styles.secondaryBtnActive : {}),
              }}
              onClick={() => {
                setShowCowSelector((current) => !current);
                if (showCowSelector) {
                  setSelectedCow(null);
                  setCowDropdownOpen(false);
                }
              }}
              onDoubleClick={() => {
                setShowCowSelector(false);
                setSelectedCow(null);
                setCowDropdownOpen(false);
              }}
            >
              <span style={styles.actionIconWrapInspect}>
                <Eye size={16} />
              </span>
              <span style={styles.actionLabel}>{t("home.inspectCow")}</span>
            </button>

            <button
              type="button"
              style={{
                ...styles.secondaryBtn,
                ...styles.viewBtn,
                ...(inspectActive ? styles.btnDisabled : null),
              }}
              disabled={inspectActive}
              onClick={() => {
                setShowCowSelector(false);
                setCowDropdownOpen(false);
                navigate("/view-cows");
              }}
            >
              <span style={styles.actionIconWrapView}>
                <List size={16} />
              </span>
              <span style={styles.actionLabel}>{t("home.viewAllCows")}</span>
            </button>
          </div>

          {showCowSelector ? (
            <div style={styles.dropdownWrap} ref={cowSelectorRef}>
              <button
                type="button"
                style={{
                  ...styles.dropdownTrigger,
                  ...(cowDropdownOpen ? styles.dropdownTriggerOpen : null),
                }}
                onClick={() => setCowDropdownOpen((current) => !current)}
              >
                <span
                  style={{
                    ...styles.dropdownTriggerText,
                    ...(!selectedCow ? styles.dropdownPlaceholder : null),
                  }}
                >
                  {selectedCow
                    ? formatCowName(selectedCow.cowName)
                    : t("home.selectCow")}
                </span>
                <ChevronDown
                  size={20}
                  color="#1f2937"
                  style={{
                    transform: cowDropdownOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 160ms ease",
                  }}
                />
              </button>

              {cowDropdownOpen ? (
                <div style={styles.dropdownPanel}>
                  <button
                    type="button"
                    style={{
                      ...styles.dropdownOption,
                      ...(!selectedCow ? styles.dropdownOptionActive : null),
                    }}
                    onClick={() => handleSelectedCowChange("")}
                  >
                    <span>{t("home.selectCow")}</span>
                    {!selectedCow ? <Check size={18} color="#177a3c" /> : null}
                  </button>

                  {cows.map((cow) => (
                    <button
                      key={cow._id}
                      type="button"
                      style={{
                        ...styles.dropdownOption,
                        ...(selectedCow?._id === cow._id ? styles.dropdownOptionActive : null),
                      }}
                      onClick={() => handleSelectedCowChange(cow._id)}
                    >
                      <span>{formatCowName(cow.cowName)}</span>
                      {selectedCow?._id === cow._id ? (
                        <Check size={18} color="#177a3c" />
                      ) : null}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {selectedCow ? (
            <div style={styles.profileCard}>
              <div style={styles.profileTop}>
                {selectedCowImageUrl && !cowImageBroken ? (
                  <img
                    src={selectedCowImageUrl}
                    alt={formatCowName(selectedCow.cowName)}
                    style={styles.cowAvatar}
                    onError={() => setCowImageBroken(true)}
                  />
                ) : (
                  <div style={styles.cowAvatarFallback}>
                    {selectedCow.gender === "Female" ? "F" : "M"}
                  </div>
                )}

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
                  icon={<Syringe size={16} color="#166634" />}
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

              <button
                style={styles.scanBtn}
                onClick={() => navigate(`/scan/${selectedCow._id}`)}
              >
                <ScanLine size={18} />
                {t("home.startNewScan")}
              </button>
            </div>
          ) : showCowSelector ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>🐄</div>
              <div style={styles.emptyTitle}>{t("home.noCowSelected")}</div>
              <div style={styles.emptyText}>
                {t("home.noCowSelectedText")}
              </div>
            </div>
          ) : (
            <div style={styles.inspectHint}>
              <div style={styles.inspectHintContent}>
                <div style={styles.inspectHintItem}>
                  <span style={styles.inspectHintBullet}>+</span>
                  <div style={styles.inspectHintCopy}>
                    <span style={styles.inspectHintTitle}>{t("home.addNewCow")}</span>
                    <span style={styles.inspectHintText}>{t("home.addNewCowHint")}</span>
                  </div>
                </div>

                <div style={{ ...styles.inspectHintItem, marginTop: "12px" }}>
                  <span style={styles.inspectHintBullet}>◎</span>
                  <div style={styles.inspectHintCopy}>
                    <span style={styles.inspectHintTitle}>
                      {t("home.inspectCow")}
                    </span>
                    <span style={styles.inspectHintText}>
                      {t(
                        "home.inspectCowHint",
                        "Tap the Inspect Cow button to select a cow — view their health details or upload a scan for them.",
                      )}
                    </span>
                  </div>
                </div>

                <div style={{ ...styles.inspectHintItem, marginTop: "12px" }}>
                  <span style={styles.inspectHintBullet}>≡</span>
                  <div style={styles.inspectHintCopy}>
                    <span style={styles.inspectHintTitle}>{t("home.viewAllCows")}</span>
                    <span style={styles.inspectHintText}>{t("home.viewAllCowsHint")}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {selectedCow ? (
          <div style={styles.card}>
            <div style={styles.sectionHeader}>
              <div>
                <div style={styles.sectionEyebrow}>{t("home.weeklyActivity")}</div>
                <h3 style={styles.sectionTitle}>
                  {formatCowName(selectedCow.cowName)} {t("home.weeklyRhythm")}
                </h3>
                <p style={styles.activitySummary}>
                  {latestWeeklyScore !== null
                    ? t("home.weeklySummaryToday", { score: latestWeeklyScore })
                    : t("home.weeklySummary")}
                </p>
              </div>
            </div>

            <div style={styles.activityCardShell}>
              {highlightedWeeklyDay ? (
                <div style={styles.activityInsightCard}>
                  <div style={styles.activityInsightTop}>
                    <div>
                      <div style={styles.activityInsightEyebrow}>
                        {t("home.dayOverview", { day: highlightedWeeklyDay.day })}
                      </div>
                      <div style={styles.activityInsightTitle}>
                        {t("home.careScore", { score: highlightedWeeklyDay.value })}
                      </div>
                    </div>
                    <span
                      style={{
                        ...styles.activityInsightBadge,
                        ...getInsightBadgeStyle(highlightedWeeklyDay.value),
                      }}
                    >
                      {highlightedWeeklyDay.status}
                    </span>
                  </div>

                  <p style={styles.activityInsightText}>
                    {highlightedWeeklyDay.insight}
                  </p>

                  <div style={styles.activityMetricRow}>
                    {highlightedWeeklyDay.factors.map((factor) => (
                      <div key={factor.label} style={styles.activityMetricPill}>
                        <span>{factor.label}</span>
                        <strong>{factor.value}%</strong>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div style={styles.activityChart}>
                {selectedCowWeeklyActivity.map((item, index) => (
                  <button
                    key={item.day}
                    type="button"
                    style={{
                      ...styles.barColumn,
                      ...(activeWeeklyDay === index ? styles.barColumnActive : null),
                    }}
                    onPointerEnter={() => setActiveWeeklyDay(index)}
                    onPointerMove={() => setActiveWeeklyDay(index)}
                    onMouseEnter={() => setActiveWeeklyDay(index)}
                    onMouseMove={() => setActiveWeeklyDay(index)}
                    onFocus={() => setActiveWeeklyDay(index)}
                    onClick={() => setActiveWeeklyDay(index)}
                  >
                    {activeWeeklyDay === index ? (
                      <div style={styles.barTooltip}>
                        <strong>{item.day}</strong> {item.value}%
                      </div>
                    ) : null}
                    <div style={styles.barScorePill}>{item.value}%</div>
                    <div style={styles.barTrack}>
                      <div
                        style={{
                          ...styles.barFill,
                          ...getBarFillStyle(item.value),
                          height: item.value ? `${item.value}%` : "0%",
                          opacity: item.value ? 1 : 0.2,
                        }}
                      />
                    </div>
                    <span style={styles.barLabel}>{item.day}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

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

          <button
            style={styles.alertBtn}
            onClick={() => navigate("/outbreak-map")}
          >{t("home.outbreakBtn")}</button>
        </div>

        <div style={styles.bottomDock}>
          <div style={styles.quickActions}>
            <div style={styles.quickTitle}>{t("home.quickActions")}</div>

            <button
              style={styles.actionBtn}
              onClick={() => navigate("/past-history")}
            >
              <Sparkles size={18} />
              {t("home.viewPastHistory")}
            </button>
          </div>

          <p style={styles.footerText}>{t("home.footerText")}</p>
        </div>
      </div>

      {/* ─── NOTIFICATION SHEET ──────────────────────────────────────────────── */}
      {showNotificationSheet && (
        <div
          style={styles.notificationOverlay}
          ref={notifRef}
          onClick={() => setShowNotificationSheet(false)}
        >
          <div
            style={styles.notificationSheet}
            onClick={(event) => event.stopPropagation()}
          >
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
  const cardToneStyle =
    tone === "mint"
      ? styles.statCardMint
      : tone === "sage"
        ? styles.statCardSage
        : tone === "warm"
          ? styles.statCardWarm
          : null;

  const iconToneStyle =
    tone === "mint"
      ? styles.statIconMint
      : tone === "sage"
        ? styles.statIconSage
        : tone === "warm"
          ? styles.statIconWarm
          : null;

  return (
    <div
      style={{
        ...styles.statCard,
        ...cardToneStyle,
      }}
    >
      <div style={{ ...styles.statIcon, ...iconToneStyle }}>{icon}</div>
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

function buildWeeklyActivity(cow, scans) {
  const days = getLast7Days();
  const sortedScans = [...(Array.isArray(scans) ? scans : [])].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
  );

  return days.map((date) => {
    const dayScans = sortedScans.filter((scan) => isSameDay(scan?.createdAt, date));
    const hasScan = dayScans.length > 0;
    const primaryScan = dayScans.at(-1) || null;

    const milkScore = getMilkScore(cow, primaryScan);
    const healthScore = getHealthScanScore(primaryScan);
    const vaccinationScore = getVaccinationScore(cow, primaryScan);
    const feedingScore = getFeedingScore(primaryScan);
    const activityScore = getActivityScore(primaryScan, dayScans.length);

    let value;

    if (!hasScan) {
      value = null;
    } else {
      value = Math.round(
        milkScore * 0.3 +
        healthScore * 0.3 +
        vaccinationScore * 0.15 +
        feedingScore * 0.15 +
        activityScore * 0.1
      );
    }

    return {
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      value: clamp(value, 0, 100),
      status: getScoreStatus(value),
      insight: buildDayInsight({
        value,
        milkScore,
        healthScore,
        vaccinationScore,
        feedingScore,
        activityScore,
        scan: primaryScan,
        scanCount: dayScans.length,
      }),
      factors: [
        { label: "Milk", value: milkScore },
        { label: "Health", value: healthScore },
        { label: "Vaccine", value: vaccinationScore },
        { label: "Feeding", value: feedingScore },
        { label: "Activity", value: activityScore },
      ],
    };
  });
}

function getLast7Days() {
  const today = startOfDay(new Date());
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });
}

function getFallbackScore(cow) {
  const milk = Number(cow?.milkProduction || 0);
  const age = Number(cow?.ageYears || 0);
  const done = Number(cow?.vaccinationsDone || 0);
  const pending = Number(cow?.vaccinationsPending || 0);

  let score = 60;

  if (milk > 10) score += 10;
  else if (milk > 5) score += 5;

  if (age <= 5) score += 8;
  else if (age <= 10) score += 4;

  const total = done + pending;
  if (total > 0) {
    score += Math.round((done / total) * 15);
  }

  if (pending > 0) score -= 8;

  return clamp(score, 40, 90);
}

function getMilkScore(cow, scan) {
  const baseline = Number(cow?.milkProduction || 0);
  if (baseline <= 0) return 82;
  if (scan?.symptom_milkReduced) return 52;
  if ((scan?.lsd_percent || 0) >= 60) return 64;
  return 92;
}

function getHealthScanScore(scan) {
  if (!scan) return 78;

  const severityMap = {
    none: 96,
    mild: 74,
    moderate: 52,
    severe: 28,
  };

  const severityBase =
    severityMap[String(scan.severity || "none").toLowerCase()] ?? 78;

  const symptomPenalty =
    (scan.symptom_fever ? 16 : 0) +
    (scan.symptom_discharge ? 12 : 0) +
    (scan.symptom_eatingLess ? 10 : 0) +
    (scan.symptom_milkReduced ? 10 : 0);

  const riskPenalty = Math.min(25, Math.round(Number(scan.lsd_percent || 0) / 4));

  return clamp(severityBase - symptomPenalty - riskPenalty, 15, 100);
}

function getVaccinationScore(cow, scan) {
  const done = Number(cow?.vaccinationsDone || 0);
  const pending = Number(cow?.vaccinationsPending || 0);
  const total = done + pending;

  if (scan?.symptom_vaccinated) {
    return pending > 0 ? 76 : 96;
  }

  if (total === 0) return 68;
  return clamp(Math.round((done / total) * 100), 40, 100);
}

function getFeedingScore(scan) {
  if (!scan) return 84;
  if (scan.symptom_eatingLess) return 48;
  if (scan.symptom_fever || scan.symptom_discharge) return 66;
  return 92;
}

function getActivityScore(scan, scanCountForDay) {
  if (!scan) return 80;

  let score = 88;
  if (scan.symptom_fever) score -= 18;
  if (scan.symptom_eatingLess) score -= 14;
  if (scan.symptom_discharge) score -= 10;
  if ((scan.lsd_percent || 0) >= 60) score -= 16;
  if (scanCountForDay > 0) score += 4;

  return clamp(score, 35, 100);
}

function getBarFillStyle(value) {
  if (value < 50) {
    return {
      background: "linear-gradient(180deg, #f59e0b 0%, #dc2626 100%)",
    };
  }

  if (value < 80) {
    return {
      background: "linear-gradient(180deg, #f7d76a 0%, #f59e0b 100%)",
    };
  }

  return {
    background: "linear-gradient(180deg, #70cf88 0%, #239754 100%)",
  };
}

function getInsightBadgeStyle(value) {
  if (value < 50) {
    return {
      background: "rgba(239, 68, 68, 0.12)",
      color: "#b91c1c",
    };
  }

  if (value < 80) {
    return {
      background: "rgba(245, 158, 11, 0.14)",
      color: "#b45309",
    };
  }

  return {
    background: "rgba(34, 197, 94, 0.12)",
    color: "#15803d",
  };
}

function getScoreStatus(value) {
  if (value < 50) return "Risk";
  if (value < 80) return "Moderate";
  return "Healthy";
}

function buildDayInsight({
  value,
  milkScore,
  healthScore,
  vaccinationScore,
  feedingScore,
  activityScore,
  scan,
  scanCount,
}) {
  const messages = [];

  if (!scan) {
    messages.push("No fresh scan was logged, so this score uses recent care history.");
  } else {
    if (scan.symptom_fever) messages.push("Fever symptoms reduced the health score.");
    if (scan.symptom_milkReduced) messages.push("Milk reduction lowered the milk score.");
    if (scan.symptom_eatingLess) messages.push("Lower appetite affected the feeding score.");
    if (scan.symptom_discharge) messages.push("Discharge symptoms increased the risk level.");
    if (Number(scan.lsd_percent || 0) >= 60) {
      messages.push("Higher LSD risk from the latest scan pulled the score down.");
    }
  }

  if (vaccinationScore < 80) {
    messages.push("Pending vaccination status is still affecting care consistency.");
  }

  if (activityScore >= 85 && scanCount > 0) {
    messages.push("Recent check activity supported today's rhythm.");
  }

  if (messages.length === 0) {
    if (value >= 80) {
      return "Stable milk, reassuring scan signs, and better vaccination coverage kept this day in a healthy zone.";
    }
    return "Care signals stayed mixed today, with some indicators requiring attention but no severe drop.";
  }

  return messages.slice(0, 2).join(" ");
}

function isSameDay(left, right) {
  const leftDate = startOfDay(new Date(left));
  const rightDate = startOfDay(new Date(right));
  return leftDate.getTime() === rightDate.getTime();
}

function isWithinLastDays(value, days, relativeTo = new Date()) {
  if (!value) return false;
  const date = new Date(value);
  const end = endOfDay(relativeTo);
  const start = startOfDay(relativeTo);
  start.setDate(start.getDate() - (days - 1));
  return date >= start && date <= end;
}

function isWithinCurrentWeek(value, relativeTo = new Date()) {
  if (!value) return false;

  const date = new Date(value);
  const currentDate = startOfDay(relativeTo);
  const start = startOfDay(currentDate);
  start.setDate(currentDate.getDate() - currentDate.getDay());

  const end = endOfDay(start);
  end.setDate(start.getDate() + 6);

  return date >= start && date <= end;
}

function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function endOfDay(value) {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

const styles = {
  container: {
    position: "relative",
    minHeight: "auto",
    display: "block",
    overflowY: "visible",
    background: "var(--background)",
    color: "var(--text)",
    fontFamily: "Georgia, 'Times New Roman', serif",
    margin: 0,
    padding: 0,
  },

  hero: {
    position: "relative",
    overflow: "hidden",
    padding: "52px 18px 22px",
    background:
      "linear-gradient(180deg, #1f8b4c 0%, #2ea25d 48%, #65be7e 100%)",
    borderBottomLeftRadius: "28px",
    borderBottomRightRadius: "28px",
    boxShadow: "0 14px 32px rgba(26, 90, 52, 0.18)",
    marginTop: 0,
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
    display: "block",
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
    background: "linear-gradient(180deg, #ffffff 0%, #f7fbf8 100%)",
    borderRadius: "20px",
    padding: "16px 12px",
    textAlign: "center",
    boxShadow: "0 8px 22px rgba(35, 74, 42, 0.06)",
    border: "1px solid rgba(47, 183, 101, 0.08)",
    width: "100%",
  },

  statCardMint: {
    background: "linear-gradient(180deg, #f5fcf8 0%, #eef9f3 100%)",
    border: "1px solid rgba(122, 205, 162, 0.24)",
  },

  statCardSage: {
    background: "linear-gradient(180deg, #f7fbf6 0%, #f0f7ee 100%)",
    border: "1px solid rgba(140, 191, 146, 0.22)",
  },

  statCardWarm: {
    background: "linear-gradient(180deg, #fff8ef 0%, #fff3e2 100%)",
    border: "1px solid rgba(240, 196, 131, 0.24)",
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

  statIconMint: {
    background: "#e8f7ef",
  },

  statIconSage: {
    background: "#edf6ea",
  },

  statIconWarm: {
    background: "#fff0da",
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

  activitySummary: {
    margin: "8px 0 0",
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.5,
    maxWidth: "320px",
  },

  activityCardShell: {
    marginTop: "16px",
    padding: "16px",
    borderRadius: "24px",
    background: "linear-gradient(180deg, #fbfefb 0%, #eef7f1 100%)",
    border: "1px solid rgba(47, 183, 101, 0.08)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.95)",
  },

  activityInsightCard: {
    padding: "14px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.82)",
    border: "1px solid rgba(47, 183, 101, 0.08)",
    boxShadow: "0 10px 20px rgba(32, 64, 40, 0.05)",
    marginBottom: "14px",
  },

  activityInsightTop: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "10px",
  },

  activityInsightEyebrow: {
    fontSize: "11px",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#15803d",
    fontWeight: "700",
  },

  activityInsightTitle: {
    marginTop: "5px",
    color: "var(--text)",
    fontSize: "18px",
    fontWeight: "700",
  },

  activityInsightBadge: {
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },

  activityInsightText: {
    margin: "10px 0 0",
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.55,
  },

  activityMetricRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "12px",
  },

  activityMetricPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "7px 10px",
    borderRadius: "999px",
    background: "rgba(226, 241, 230, 0.95)",
    border: "1px solid rgba(47, 183, 101, 0.1)",
    color: "var(--text)",
    fontSize: "12px",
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

  cowAvatarFallback: {
    width: "76px",
    height: "76px",
    borderRadius: "24px",
    border: "3px solid #cbefcf",
    boxShadow: "0 8px 20px rgba(47, 183, 101, 0.16)",
    background: "linear-gradient(135deg, #edf8f0 0%, #dcefe2 100%)",
    color: "#166534",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "24px",
    fontWeight: "800",
    flexShrink: 0,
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

  scanBtn: {
    width: "100%",
    marginTop: "16px",
    padding: "15px 14px",
    borderRadius: "16px",
    border: "1px solid rgba(47, 183, 101, 0.2)",
    background: "linear-gradient(135deg, #1f8d4d 0%, #1d7a43 100%)",
    color: "white",
    fontWeight: "700",
    fontSize: "15px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    boxShadow: "0 10px 22px rgba(29, 122, 67, 0.22)",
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

  // ─── Option C: clean white card ──────────────────────────────────────────────
  inspectHint: {
    marginTop: "16px",
    padding: "16px",
    borderRadius: "18px",
    background: "#ffffff",
    border: "1px solid rgba(47, 183, 101, 0.18)",
    boxShadow: "0 4px 14px rgba(35, 74, 42, 0.06)",
  },

  inspectHintItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
  },

  inspectHintBullet: {
    width: "24px",
    height: "24px",
    borderRadius: "999px",
    background: "#edf8f0",
    color: "#166534",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    fontWeight: "800",
    flexShrink: 0,
  },

  inspectHintContent: {
    display: "flex",
    flexDirection: "column",
    gap: "0",
  },

  inspectHintCopy: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
  },

  inspectHintTitle: {
    color: "#166534",
    fontSize: "13px",
    fontWeight: "700",
  },

  inspectHintText: {
    color: "#4b7560",
    fontSize: "12px",
    lineHeight: 1.45,
  },

  actionRow: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "8px",
    marginTop: "16px",
  },

  primaryBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: "8px",
    minHeight: "72px",
    minWidth: 0,
    padding: "12px 12px",
    borderRadius: "22px",
    border: "1px solid rgba(47, 183, 101, 0.16)",
    background: "linear-gradient(135deg, #edf8f0 0%, #dcefe2 100%)",
    color: "#166534",
    fontWeight: "700",
    fontSize: "12px",
    boxShadow:
      "0 10px 22px rgba(47, 123, 79, 0.08), inset 0 1px 0 rgba(255,255,255,0.95)",
    letterSpacing: 0,
    textAlign: "left",
    whiteSpace: "nowrap",
    overflow: "hidden",
  },

  secondaryBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: "8px",
    minHeight: "72px",
    minWidth: 0,
    padding: "12px 12px",
    borderRadius: "22px",
    border: "1px solid rgba(24, 64, 38, 0.1)",
    background: "var(--card)",
    color: "var(--text)",
    fontWeight: "700",
    fontSize: "12px",
    boxShadow:
      "0 12px 24px rgba(32, 64, 40, 0.06), inset 0 1px 0 rgba(255,255,255,0.88)",
    letterSpacing: 0,
    textAlign: "left",
    whiteSpace: "nowrap",
    overflow: "hidden",
  },

  inspectBtn: {
    background: "linear-gradient(135deg, #fbf2e4 0%, #f6e7d1 100%)",
    border: "1px solid rgba(198, 153, 101, 0.22)",
    color: "#8a5a24",
    boxShadow:
      "0 10px 22px rgba(175, 132, 80, 0.1), inset 0 1px 0 rgba(255,255,255,0.95)",
  },

  viewBtn: {
    background: "linear-gradient(135deg, #edf8f0 0%, #dcefe2 100%)",
    border: "1px solid rgba(47, 183, 101, 0.16)",
    color: "#166534",
    boxShadow:
      "0 10px 22px rgba(47, 123, 79, 0.08), inset 0 1px 0 rgba(255,255,255,0.95)",
  },

  secondaryBtnActive: {
    background: "linear-gradient(135deg, #f3e4cf 0%, #ecd7b8 100%)",
    border: "1px solid rgba(198, 153, 101, 0.28)",
    color: "#7c4a1d",
    boxShadow:
      "0 12px 24px rgba(175, 132, 80, 0.12), inset 0 1px 0 rgba(255,255,255,0.96)",
  },

  actionIconWrapPrimary: {
    width: "28px",
    height: "28px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(47, 183, 101, 0.1)",
    color: "#15803d",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7)",
    flexShrink: 0,
  },

  actionIconWrapInspect: {
    width: "28px",
    height: "28px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(198, 153, 101, 0.14)",
    color: "#9a6a34",
    flexShrink: 0,
  },

  actionIconWrapView: {
    width: "28px",
    height: "28px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(47, 183, 101, 0.1)",
    color: "#15803d",
    flexShrink: 0,
  },

  actionLabel: {
    display: "block",
    lineHeight: 1,
    whiteSpace: "nowrap",
    minWidth: 0,
  },

  btnDisabled: {
    opacity: 0.38,
    cursor: "not-allowed",
    pointerEvents: "none",
  },

  dropdownWrap: {
    marginTop: "16px",
    position: "relative",
  },

  dropdownTrigger: {
    width: "100%",
    minHeight: "58px",
    padding: "16px 18px",
    borderRadius: "18px",
    background: "linear-gradient(180deg, #ffffff 0%, #f5faf6 100%)",
    border: "1px solid rgba(47, 183, 101, 0.16)",
    boxShadow: "0 10px 22px rgba(35, 74, 42, 0.06)",
    color: "var(--text)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    textAlign: "left",
  },

  dropdownTriggerOpen: {
    border: "1px solid rgba(47, 183, 101, 0.24)",
    boxShadow: "0 12px 24px rgba(35, 74, 42, 0.08)",
  },

  dropdownTriggerText: {
    fontSize: "17px",
    fontWeight: "700",
    lineHeight: 1.3,
    color: "var(--text)",
  },

  dropdownPlaceholder: {
    color: "#5f6f63",
  },

  dropdownPanel: {
    marginTop: "10px",
    padding: "8px",
    borderRadius: "18px",
    background: "linear-gradient(180deg, #f7fbf8 0%, #edf6f0 100%)",
    border: "1px solid rgba(47, 183, 101, 0.14)",
    boxShadow: "0 18px 30px rgba(35, 74, 42, 0.1)",
    maxHeight: "260px",
    overflowY: "auto",
  },

  dropdownOption: {
    width: "100%",
    minHeight: "50px",
    padding: "12px 14px",
    borderRadius: "14px",
    border: "none",
    background: "transparent",
    color: "var(--text)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    textAlign: "left",
    fontSize: "16px",
    fontWeight: "600",
  },

  dropdownOptionActive: {
    background: "#ffffff",
    boxShadow: "0 8px 18px rgba(35, 74, 42, 0.08)",
  },

  activityChart: {
    minHeight: "198px",
    background: "linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(239,247,241,0.92) 100%)",
    borderRadius: "20px",
    padding: "16px 10px 12px",
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    gap: "8px",
    alignItems: "end",
  },

  barColumn: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
    height: "100%",
    minWidth: 0,
    padding: "8px 4px 6px",
    borderRadius: "18px",
    border: "none",
    background: "transparent",
    transition: "background 160ms ease, transform 160ms ease",
  },

  barColumnActive: {
    background: "rgba(255,255,255,0.85)",
    transform: "translateY(-2px)",
    boxShadow: "0 10px 18px rgba(32, 64, 40, 0.06)",
  },

  barTooltip: {
    position: "absolute",
    top: "-8px",
    left: "50%",
    transform: "translate(-50%, -100%)",
    padding: "6px 8px",
    borderRadius: "10px",
    background: "#163c28",
    color: "white",
    fontSize: "11px",
    fontWeight: "700",
    whiteSpace: "nowrap",
    boxShadow: "0 10px 18px rgba(22, 60, 40, 0.18)",
    zIndex: 2,
    pointerEvents: "none",
  },

  barScorePill: {
    fontSize: "11px",
    fontWeight: "700",
    color: "var(--text-secondary)",
  },

  barTrack: {
    width: "100%",
    height: "120px",
    maxWidth: "26px",
    background: "linear-gradient(180deg, rgba(212,235,214,0.92) 0%, rgba(224,240,225,0.72) 100%)",
    borderRadius: "999px",
    display: "flex",
    alignItems: "flex-end",
    overflow: "hidden",
  },

  barFill: {
    width: "100%",
    background: "linear-gradient(180deg, #70cf88 0%, #239754 100%)",
    borderRadius: "999px",
    boxShadow: "0 8px 16px rgba(35, 151, 84, 0.18)",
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
    padding: "20px",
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
    marginTop: "6px",
    color: "var(--warning-text)",
    fontSize: "14px",
    lineHeight: 1.6,
  },

  alertBtn: {
    width: "100%",
    marginTop: "16px",
    padding: "15px",
    borderRadius: "16px",
    border: "none",
    background: "var(--warning-soft-2)",
    color: "var(--warning-text)",
    fontWeight: "700",
    fontSize: "15px",
  },

  bottomDock: {
    marginTop: "14px",
    paddingTop: "0",
    paddingBottom: "8px",
  },

  quickActions: {
    background: "linear-gradient(180deg, #1f8d4d 0%, #1d7a43 100%)",
    padding: "22px",
    borderRadius: "24px",
    boxShadow: "0 14px 26px rgba(29, 122, 67, 0.2)",
  },

  quickTitle: {
    color: "white",
    fontSize: "20px",
    fontWeight: "700",
    marginBottom: "14px",
  },

  actionBtn: {
    width: "100%",
    padding: "18px 16px",
    borderRadius: "18px",
    border: "1px solid rgba(255,255,255,0.14)",
    marginTop: "10px",
    fontSize: "16px",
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
    margin: "18px 0 0",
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

  // ─── UPDATED: upcoming dot → sage green instead of blue ──────────────────────
  notifSummaryDot: (type) => ({
    display: "inline-block",
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: type === "pending" ? "#f59e0b" : "#6aab82",
  }),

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

  // ─── UPDATED: upcoming card → sage green instead of blue ─────────────────────
  notificationCardUpcoming: {
    borderLeft: "4px solid #6aab82",
    background: "linear-gradient(135deg, rgba(106,171,130,0.08) 0%, var(--card) 100%)",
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

  // ─── UPDATED: upcoming badge → sage green instead of blue ────────────────────
  typeBadgeUpcoming: {
    background: "rgba(106,171,130,0.16)",
    color: "#1e5e38",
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
