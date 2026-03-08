import React from "react";
import { Menu, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ViewAllCows from "./ViewAllCows";

export default function Home() {
  const [userName, setUserName] = useState("");
const navigate = useNavigate();
const [showCows, setShowCows] = useState(false);
const [cows, setCows] = useState([]);
const [selectedCow, setSelectedCow] = useState(null);
  useEffect(() => {

const storedUser = localStorage.getItem("user");

  if (storedUser) {
    const parsedUser = JSON.parse(storedUser);
    setUserName(parsedUser.name);

    fetch(`http://localhost:5000/api/cow/user/${parsedUser._id}`)
      .then((res) => res.json())
      .then((data) => {
        setCows(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setCows([]);
      });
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
  <select
  style={styles.dropdown}
  onChange={(e) => {
    const cow = cows.find(c => c._id === e.target.value);
    setSelectedCow(cow);
  }}
>
  <option value="">Select Cow</option>

  {cows.map((cow) => (
    <option key={cow._id} value={cow._id}>
      {cow.cowName}
    </option>
  ))}
</select>
  {/* Empty State */}
  {selectedCow ? (
  <div style={styles.cowInfo}>

{selectedCow.photo && (
  <img
    src={`http://localhost:5000/uploads/${selectedCow.photo}`}
    alt="cow"
    style={styles.cowImage}
  />
)}

    <h4 style={{ color: "#111827", marginBottom: "6px" }}>
  {selectedCow.cowName}
</h4>
<p style={{ color: "#374151" }}>
  Age: {selectedCow.ageYears}y {selectedCow.ageMonths}m
</p>

<p style={{ color: "#374151" }}>
  Gender: {selectedCow.gender}
</p>

<p style={{ color: "#16a34a", fontWeight: "600" }}>
  Status: Healthy
</p>
  </div>
) : (

  <div style={{
    textAlign: "center",
    marginTop: "20px",
    color: "#41464e"
  }}>
    <div style={{ fontSize: "40px" }}>🐄</div>
    <p>No cow selected. Choose one from dropdown.</p>
  </div>
)}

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
dropdown: {
  width: "100%",
  padding: "10px",
  marginTop: "15px",
  borderRadius: "10px",
  background: "#f0f0f0",
  border: "1px solid #3c3434",
  fontSize: "14px",
  color: "#000", // makes dropdown text black
},

cowInfo: {
  marginTop: "20px",
  padding: "15px",
  borderRadius: "12px",
  background: "#f9fafb",
  color: "#111827",   // 👈 add this
},

cowImage: {
  width: "100%",
  maxHeight: "180px",
  objectFit: "cover",
  borderRadius: "12px",
  marginBottom: "10px",
},
};
