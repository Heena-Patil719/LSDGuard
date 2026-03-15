import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCow, getCowScans } from "../services/api";
import ScanCard from "../components/ScanCard";

export default function CowDetails() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [cow, setCow] = useState(null);
  const [scans, setScans] = useState([]);

  const [monthFilter, setMonthFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {

      const cowData = await getCow(id);
      setCow(cowData);

      const scanData = await getCowScans(id);
      setScans(scanData);

    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteScan = async (scanId) => {

    const confirmDelete = window.confirm("Delete this scan?");
    if (!confirmDelete) return;

    try {

      await fetch(`http://localhost:5000/api/scan/${scanId}`, {
        method: "DELETE"
      });

      setScans(prev => prev.filter(scan => scan._id !== scanId));

    } catch (err) {
      console.error("Delete failed:", err);
    }

  };

  if (!cow) {
    return (
      <h2 style={{ padding: "20px", color: "var(--text)" }}>
        Loading cow details...
      </h2>
    );
  }

  const filteredScans = scans.filter((scan) => {

    const scanDate = new Date(scan.createdAt);

    const monthMatch =
      monthFilter === "all" ||
      scanDate.getMonth() === parseInt(monthFilter);

    const yearMatch =
      yearFilter === "all" ||
      scanDate.getFullYear() === parseInt(yearFilter);

    return monthMatch && yearMatch;

  });

  return (

    <div
      style={{
        padding: "20px",
        maxWidth: "520px",
        margin: "auto",
        backgroundColor: "var(--background)",
        minHeight: "100vh",
        color: "var(--text)"
      }}
    >

      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        style={{
          marginBottom: "18px",
          background: "var(--primary)",
          color: "white",
          border: "none",
          padding: "8px 16px",
          borderRadius: "6px",
          cursor: "pointer",
          fontWeight: "bold"
        }}
      >
        ← Back
      </button>


      {/* Cow Profile */}
      <div
        style={{
          background: "var(--card)",
          padding: "20px",
          borderRadius: "14px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
          marginBottom: "25px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start"
        }}
      >

        <div>

          <h2 style={{ marginTop: 0, marginBottom: "10px" }}>
            {cow.cowName}
          </h2>

          <p><b>Owner:</b> {cow.ownerName}</p>
          <p><b>Gender:</b> {cow.gender}</p>
          <p><b>Age:</b> {cow.ageYears} years {cow.ageMonths} months</p>
          <p><b>Milk Production:</b> {cow.milkProduction} L/day</p>

          {cow.healthReport && (
            <p>
              <b>Health Report:</b>{" "}
              <a
                href={`http://localhost:5000/uploads/${cow.healthReport}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  color: "var(--primary)",
                  fontWeight: "bold",
                  textDecoration: "none"
                }}
              >
                View Report
              </a>
            </p>
          )}

        </div>


        {/* Cow Image */}
        {cow.photo && (
          <img
            src={`http://localhost:5000/uploads/${cow.photo}`}
            alt="Cow"
            style={{
              width: "95px",
              height: "95px",
              borderRadius: "50%",
              objectFit: "cover",
              border: "4px solid var(--input)",
              boxShadow: "0 3px 8px rgba(0,0,0,0.15)"
            }}
          />
        )}

      </div>


      {/* Scan History */}
      <h2 style={{ marginBottom: "12px" }}>Scan History</h2>


      {/* Filters */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "15px"
        }}
      >

        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          style={{
            flex: 1,
            padding: "6px",
            borderRadius: "6px",
            border: "1px solid var(--input)",
            background: "var(--card)",
            color: "var(--text)"
          }}
        >
          <option value="all">Month</option>
          <option value="0">January</option>
          <option value="1">February</option>
          <option value="2">March</option>
          <option value="3">April</option>
          <option value="4">May</option>
          <option value="5">June</option>
          <option value="6">July</option>
          <option value="7">August</option>
          <option value="8">September</option>
          <option value="9">October</option>
          <option value="10">November</option>
          <option value="11">December</option>
        </select>


        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          style={{
            flex: 1,
            padding: "6px",
            borderRadius: "6px",
            border: "1px solid var(--input)",
            background: "var(--card)",
            color: "var(--text)"
          }}
        >
          <option value="all">Year</option>
          <option value="2026">2026</option>
          <option value="2025">2025</option>
          <option value="2024">2024</option>
        </select>

      </div>


      {/* Scan List */}
      {filteredScans.length === 0 && (
        <p style={{ color: "var(--text-secondary)" }}>No scans available</p>
      )}

      {filteredScans.map((scan) => (

        <div
          key={scan._id}
          style={{
            background: "var(--card)",
            padding: "12px",
            borderRadius: "10px",
            boxShadow: "0 2px 5px rgba(0,0,0,0.08)",
            marginBottom: "15px"
          }}
        >

          <ScanCard
            scan={scan}
            onDelete={handleDeleteScan}
          />

        </div>

      ))}

    </div>

  );

}