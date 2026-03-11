import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CowsPage() {

  const [cows, setCows] = useState([]);
  const [genderFilter, setGenderFilter] = useState("all");

  const navigate = useNavigate();

  useEffect(() => {

    const storedUser = localStorage.getItem("user");

    if (storedUser) {

      const parsedUser = JSON.parse(storedUser);

      fetch(`http://localhost:5000/api/cow/user/${parsedUser._id}`)
        .then(res => res.json())
        .then(data => setCows(data));

    }

  }, []);

  // COUNT VALUES
  const totalCows = cows.length;
  const maleCount = cows.filter(c => c.gender === "Male").length;
  const femaleCount = cows.filter(c => c.gender === "Female").length;

  // FILTER LOGIC
  const filteredCows =
    genderFilter === "all"
      ? cows
      : cows.filter(c => c.gender === genderFilter);

  // DELETE FUNCTION
  const handleDelete = async (cowId, e) => {

    e.stopPropagation();

    const confirm = window.confirm("Are you sure you want to delete this cow?");

    if (!confirm) return;

    try {

      const res = await fetch(`http://localhost:5000/api/cow/${cowId}`, {
        method: "DELETE"
      });

      if (res.ok) {
        setCows(prev => prev.filter(cow => cow._id !== cowId));
      } else {
        alert("Failed to delete cow");
      }

    } catch (err) {
      console.error(err);
    }

  };

  return (

    <div
      style={{
        width: "100%",
        maxWidth: "1800px",
        margin: "0 auto",
        padding: "20px",
        boxSizing: "border-box",
        backgroundColor: "#eafaf1",
        minHeight: "100vh"
      }}
    >

      {/* Header */}
      <div
        style={{
          width: "100%",
          background: "linear-gradient(135deg,#2fb365,#28a45c)",
          padding: "20px",
          borderRadius: "14px",
          color: "white",
          marginBottom: "18px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.15)"
        }}
      >

        <h2 style={{ margin: 0 }}>🐄 My Cows</h2>

        <p style={{ margin: "6px 0 0 0", fontSize: "15px", opacity: 0.9 }}>
          Manage your cattle
        </p>

      </div>

      {/* COUNT DISPLAY */}
      <div
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "15px",
          fontSize: "16px",
          fontWeight: "500"
        }}
      >
        <span>Total: {totalCows}</span>
        <span>Male: {maleCount}</span>
        <span>Female: {femaleCount}</span>
      </div>

      {/* FILTER */}
      <div style={{ marginBottom: "20px" }}>

        <select
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value)}
          style={{
            padding: "8px 10px",
            borderRadius: "8px",
            border: "1px solid #ccc",
            fontSize: "14px"
          }}
        >
          <option value="all">All Cows</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>

      </div>

      {/* Cow Cards */}
      {filteredCows.map((cow) => (

        <div
          key={cow._id}
          onClick={() => navigate(`/cow/${cow._id}`)}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "18px",
            padding: "18px",
            marginBottom: "16px",
            borderRadius: "16px",
            background: "linear-gradient(145deg,#ffffff,#f3f6f7)",
            boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
            cursor: "pointer"
          }}
        >

          {/* Cow Image */}
          <div
            style={{
              width: "70px",
              height: "70px",
              borderRadius: "50%",
              overflow: "hidden",
              background: "#eee",
              flexShrink: 0
            }}
          >

            {cow.photo ? (

              <img
                src={`http://localhost:5000/uploads/${encodeURIComponent(cow.photo)}`}
                alt={cow.cowName}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover"
                }}
              />

            ) : "🐄"}

          </div>

          {/* Cow Info */}
          <div style={{ flex: 1 }}>

            <h3 style={{ margin: 0, fontSize: "19px" }}>
              {cow.cowName}
            </h3>

            <p style={{ margin: "6px 0", fontSize: "15px" }}>
              {cow.gender}
            </p>

            <p style={{ margin: 0, fontSize: "15px" }}>
              {cow.ageYears}y {cow.ageMonths}m
            </p>

          </div>

          {/* RIGHT SIDE BUTTONS */}
          <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>

            {/* DELETE BUTTON */}
            <button
              onClick={(e) => handleDelete(cow._id, e)}
              style={{
                border: "none",
                background: "#fee2e2",
                color: "#dc2626",
                borderRadius: "8px",
                padding: "6px 10px",
                cursor: "pointer",
                fontSize: "16px"
              }}
            >
              🗑
            </button>

            <div style={{ fontSize: "24px", color: "#888" }}>›</div>

          </div>

        </div>

      ))}

    </div>

  );

}