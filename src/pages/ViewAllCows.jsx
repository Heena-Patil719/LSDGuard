import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const getCowPhotoSrc = (photo) => {
  if (!photo) {
    return "";
  }

  if (photo.startsWith("http://") || photo.startsWith("https://")) {
    return photo;
  }

  return `http://localhost:3000/uploads/${encodeURIComponent(photo)}`;
};

if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.innerHTML = `
    @keyframes slideUp {
      from {
        transform: translateY(40px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
  `;
  document.head.appendChild(style);
}

export default function ViewAllCows({ onClose }) {
  const [cows, setCows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [brokenImages, setBrokenImages] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      setLoading(false);
      return;
    }

    const user = JSON.parse(storedUser);

    if (!user || !user._id) {
      setLoading(false);
      return;
    }

    fetch(`http://localhost:3000/api/cow/user/${user._id}`)
      .then((res) => res.json())
      .then((data) => {
        console.log("Cows from API:", data);
        setCows(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.log("Fetch error:", err);
        setCows([]);
        setLoading(false);
      });
  }, []);

  return (
    <div style={styles.overlay}>
      <div style={styles.popup}>
        <div style={styles.header}>
          <h2 style={styles.title}>My Cows</h2>
          <button style={styles.closeBtn} onClick={onClose}>
            ←
          </button>
        </div>

        {loading ? (
          <p style={styles.centerText}>Loading...</p>
        ) : cows.length === 0 ? (
          <div style={styles.emptyBox}>
            <p>No cows added yet</p>
            <button style={styles.addBtn} onClick={() => navigate("/add-cow")}>
              Add Cow
            </button>
          </div>
        ) : (
          <div style={styles.list}>
            {cows.map((cow) => (
              <div key={cow._id} style={styles.card}>
                <div style={styles.avatar}>
                  {cow.photo && !brokenImages[cow._id] ? (
                    <img
                      src={getCowPhotoSrc(cow.photo)}
                      alt={cow.cowName || "cow"}
                      style={styles.avatarImg}
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [cow._id]: true }))
                      }
                    />
                  ) : cow.gender === "Female" ? (
                    "🐄"
                  ) : (
                    "🐃"
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={styles.cowName}>{cow.cowName}</div>

                  <div style={styles.infoRow}>
                    <span>
                      Age: {cow.ageYears}y {cow.ageMonths}m
                    </span>
                    <span>{cow.gender}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backdropFilter: "blur(4px)",
    zIndex: 1000,
  },

  popup: {
    width: "380px",
    maxHeight: "80vh",
    background: "var(--card)",
    borderRadius: "20px",
    padding: "20px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
    display: "flex",
    animation: "slideUp 0.3s ease",
    flexDirection: "column",
    color: "var(--text)",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },

  title: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "700",
    color: "var(--text)",
  },

  closeBtn: {
    background: "var(--input)",
    border: "none",
    borderRadius: "10px",
    padding: "6px 10px",
    cursor: "pointer",
    fontSize: "14px",
    color: "var(--text)",
  },

  list: {
    overflowY: "auto",
  },

  card: {
    display: "flex",
    alignItems: "center",
    padding: "14px",
    borderRadius: "16px",
    background: "var(--card)",
    marginBottom: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
    transition: "0.2s",
  },

  avatar: {
    width: "50px",
    height: "50px",
    borderRadius: "15px",
    overflow: "hidden",
    background: "#dcfce7",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "26px",
    marginRight: "15px",
  },

  cowName: {
    fontSize: "16px",
    fontWeight: "700",
    color: "var(--text)",
    marginBottom: "4px",
  },

  infoRow: {
    fontSize: "13px",
    color: "var(--text-secondary)",
    display: "flex",
    gap: "15px",
  },

  emptyBox: {
    textAlign: "center",
    padding: "20px",
  },

  addBtn: {
    marginTop: "10px",
    padding: "10px",
    borderRadius: "12px",
    border: "none",
    background: "#2fb765",
    color: "white",
    fontWeight: "600",
    cursor: "pointer",
  },

  centerText: {
    textAlign: "center",
  },

  avatarImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "15px",
  },
};
