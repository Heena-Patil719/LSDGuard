import React from "react";
import { Menu, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ViewAllCows from "./ViewAllCows";

export default function Home() {
  const [userName, setUserName] = useState("");
const navigate = useNavigate();
const [showCows, setShowCows] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUserName(parsedUser.name);
    }
  }, []);

  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.logoCircle}>🐄</div>
          <div>
            <h2 style={{ margin: 0, color: "white" }}>LSDGuard</h2>
            <p style={{ margin: 0, fontSize: "14px", color: "#e6f5ec" }}>
              Welcome, {userName}
            </p>
          </div>
        </div>

        {/* Bell + Hamburger */}
        <div style={styles.headerIcons}>
          <Bell size={20} color="white" />
          <Menu size={24} color="white" />
        </div>
      </div>

      {/* BODY */}
      <div style={styles.body}>
        {/* STATS */}
        <div style={styles.statsRow}>
          <StatCard title="Total Scans" value="0" />
          <StatCard title="This Week" value="0" />
          <StatCard title="Day Streak" value="0" />
        </div>

        {/* HEALTH OVERVIEW */}
        <div style={styles.card}>
  {/* Header */}
  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
    <span style={{ fontSize: "18px" }}>📈</span>
    <h3 style={{ margin: 0, fontSize: "16px" }}>
      Cattle Health Overview
    </h3>
  </div>

  {/* Empty State */}
  <div style={{
    textAlign: "center",
    marginTop: "20px",
    color: "#6b7280"
  }}>
    <div style={{ fontSize: "40px" }}>🐄</div>
    <p style={{ marginTop: "10px" }}>
      No cattle scanned yet. Start your first scan!
    </p>
  </div>

  {/* Action Buttons */}
  <div style={styles.cowActions}>
    <button 
  style={styles.primaryBtn}
  onClick={() => navigate("/add-cow")}
>
  ➕ Add New Cow
</button>

<button 
  style={styles.secondaryBtn}
  onClick={() => setShowCows(true)}

>
  📋 View All Cows
</button>

  </div>
</div>

        {/* WEEKLY ACTIVITY */}
        <div style={styles.card}>
          <h3>📈 Weekly Activity</h3>
          <div style={styles.graphPlaceholder}></div>
        </div>

        {/* QUICK ACTIONS */}
        <div style={styles.quickActions}>
          <h3 style={{ color: "white" }}>Quick Actions</h3>

          <button style={styles.actionBtn}>🐄 Start New Scan</button>

          <button style={styles.actionBtn}>🗺️ Check Outbreak Map</button>
        </div>

        <p style={styles.footerText}>Early detection saves cattle.</p>

        {showCows && (
  <ViewAllCows onClose={() => setShowCows(false)} />
)}

      </div>
    </div>
  );
}

/* ---------- Small Components ---------- */

function StatCard({ title, value }) {
  return (
    <div style={styles.statCard}>
      <div style={{ fontSize: "22px", fontWeight: "600" }}>{value}</div>
      <div style={styles.statLabel}>{title}</div>
    </div>
  );
}

/* ---------- Styles ---------- */

const styles = {
  container: {
    height: "100vh",
    overflowY: "auto",
    background: "#f5f5f5",
    fontFamily: "sans-serif",
  },

  header: {
    background: "#2fb765",
    padding: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  logoCircle: {
    width: "45px",
    height: "45px",
    borderRadius: "50%",
    background: "white",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "20px",
  },

  headerIcons: {
    display: "flex",
    gap: "15px",
    alignItems: "center",
  },

  body: {
    padding: "20px",
  },

  statsRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "10px",
    marginBottom: "20px",
  },

  statCard: {
    flex: 1,
    background: "#ffffff",
    padding: "18px",
    borderRadius: "16px",
    textAlign: "center",
    boxShadow: "0 6px 16px rgba(0,0,0,0.05)",
  },

  statLabel: {
    fontSize: "13px",
    color: "#6b7280",
    marginTop: "6px",
  },

  card: {
    background: "#ffffff",
    padding: "24px",
    borderRadius: "20px",
    marginBottom: "20px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
  },


  graphPlaceholder: {
    height: "120px",
    background: "#eee",
    borderRadius: "10px",
    marginTop: "10px",
  },

  quickActions: {
    background: "#2fb765",
    padding: "20px",
    borderRadius: "20px",
    marginTop: "20px",
  },

  actionBtn: {
    width: "100%",
    padding: "14px",
    borderRadius: "12px",
    border: "none",
    marginTop: "10px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    background: "#5fd38a",
    color: "white",
  },

  footerText: {
    textAlign: "center",
    marginTop: "20px",
    color: "#888",
  },
  cowActions: {
  display: "flex",
  gap: "10px",
  marginTop: "20px",
},

primaryBtn: {
  flex: 1,
  padding: "12px",
  borderRadius: "12px",
  border: "none",
  background: "#2fb765",
  color: "white",
  fontWeight: "600",
  cursor: "pointer",
  boxShadow: "0 4px 10px rgba(47,183,101,0.3)",
},

secondaryBtn: {
  flex: 1,
  padding: "12px",
  borderRadius: "12px",
  border: "1px solid #2fb765",
  background: "white",
  color: "#2fb765",
  fontWeight: "600",
  cursor: "pointer",
},

};
