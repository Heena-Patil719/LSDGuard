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

  // 🔴 FIXED HERE
  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {

      const cowData = await getCow(id);
      setCow(cowData);

      const scanData = await getCowScans(id);

      console.log("Scans received:", scanData); // debug check

      setScans(scanData);

    } catch (err) {
      console.error(err);
    }
  };

  if (!cow) {
    return <h2 style={{ padding: "20px" }}>Loading cow details...</h2>;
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
        padding: "16px",
        maxWidth: "500px",
        margin: "auto",
        backgroundColor: "#eafaf1",
        minHeight: "100vh"
      }}
    >

      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        style={{
          marginBottom: "15px",
          background: "#2fb365",
          color: "white",
          border: "none",
          padding: "8px 14px",
          borderRadius: "6px",
          cursor: "pointer"
        }}
      >
        ← Back
      </button>

      {/* Cow Profile */}
      <div
        style={{
          background: "white",
          padding: "16px",
          borderRadius: "12px",
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
          marginBottom: "25px"
        }}
      >

        <h2 style={{ marginTop: 0 }}>{cow.cowName}</h2>

        <p><b>Owner:</b> {cow.ownerName}</p>
        <p><b>Gender:</b> {cow.gender}</p>
        <p><b>Age:</b> {cow.ageYears} years {cow.ageMonths} months</p>
        <p><b>Milk Production:</b> {cow.milkProduction} L/day</p>

        <p><b>Vaccinations Done:</b> {cow.vaccinationsDone}</p>
        <p><b>Vaccinations Pending:</b> {cow.vaccinationsPending}</p>

      </div>

      {/* Scan History */}
      <h2 style={{ marginBottom: "10px" }}>Scan History</h2>

      {/* Filters */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "15px"
        }}
      >

        {/* Month Filter */}
        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          style={{
            flex: 1,
            padding: "6px",
            borderRadius: "6px",
            border: "1px solid #ccc"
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

        {/* Year Filter */}
        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          style={{
            flex: 1,
            padding: "6px",
            borderRadius: "6px",
            border: "1px solid #ccc"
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
        <p>No scans available</p>
      )}

      {filteredScans.map((scan) => (

        <div
          key={scan._id}
          style={{
            background: "white",
            padding: "12px",
            borderRadius: "10px",
            boxShadow: "0 2px 5px rgba(0,0,0,0.08)",
            marginBottom: "15px"
          }}
        >

          <ScanCard scan={scan} />

        </div>

      ))}

    </div>

  );

}