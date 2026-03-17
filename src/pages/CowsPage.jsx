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

      fetch(`http://localhost:3000/api/cow/user/${parsedUser._id}`)
        .then(res => res.json())
        .then(data => setCows(data));

    }

  }, []);

  const totalCows = cows.length;
  const maleCount = cows.filter(c => c.gender === "Male").length;
  const femaleCount = cows.filter(c => c.gender === "Female").length;

  const filteredCows =
    genderFilter === "all"
      ? cows
      : cows.filter(c => c.gender === genderFilter);

  const handleDelete = async (cowId, e) => {

    e.stopPropagation();

    const confirm = window.confirm("Are you sure you want to delete this cow?");
    if (!confirm) return;

    try {

      const res = await fetch(`http://localhost:3000/api/cow/${cowId}`, {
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
    minHeight: "100vh",
    backgroundColor: "var(--background)",
    color: "var(--text)",
    boxSizing: "border-box"
  }}
>

{/* HEADER */}

<div
  style={{
    width: "100%",
    background: "linear-gradient(135deg,var(--primary),var(--primary-light))",
    padding: "22px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    color: "white",
    boxShadow: "0 6px 20px rgba(0,0,0,0.15)"
  }}
>

<button
  onClick={() => navigate(-1)}
  style={{
    background: "rgba(255,255,255,0.2)",
    border: "none",
    color: "white",
    padding: "6px 10px",
    borderRadius: "8px",
    fontSize: "16px",
    cursor: "pointer"
  }}
>
←
</button>

<div>
<h2 style={{ margin: 0 }}>🐄 My Cows</h2>
<p style={{ margin: 0, fontSize: "13px", opacity: 0.9 }}>
Manage your cattle
</p>
</div>

</div>


{/* CONTENT */}

<div style={{ padding: "24px" }}>

{/* Counts */}

<div
style={{
display: "flex",
gap: "20px",
marginBottom: "18px",
fontSize: "16px",
fontWeight: "500"
}}
>
<span>Total: {totalCows}</span>
<span>Male: {maleCount}</span>
<span>Female: {femaleCount}</span>
</div>


{/* Filter */}

<div style={{ marginBottom: "22px" }}>

<select
value={genderFilter}
onChange={(e) => setGenderFilter(e.target.value)}
style={{
padding: "8px 12px",
borderRadius: "8px",
border: "1px solid var(--input)",
fontSize: "14px",
background: "var(--card)",
color: "var(--text)"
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
padding: "20px",
marginBottom: "18px",
borderRadius: "18px",
background: "var(--card)",
boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
cursor: "pointer"
}}
>

{/* Cow Image */}

<div
style={{
width: "80px",
height: "80px",
borderRadius: "50%",
overflow: "hidden",
background: "var(--input)",
flexShrink: 0
}}
>

{cow.photo ? (

<img
src={`http://localhost:3000/uploads/${encodeURIComponent(cow.photo)}`}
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

<h3 style={{ margin: 0, fontSize: "20px" }}>
{cow.cowName}
</h3>

<p style={{ margin: "6px 0", fontSize: "15px", color: "var(--text-secondary)" }}>
{cow.gender}
</p>

<p style={{ margin: 0, fontSize: "15px", color: "var(--text-secondary)" }}>
{cow.ageYears}y {cow.ageMonths}m
</p>

</div>


{/* Right Side */}

<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>

<button
onClick={(e) => handleDelete(cow._id, e)}
style={{
border: "none",
background: "#fde4e4",
color: "#dc2626",
borderRadius: "10px",
padding: "7px 10px",
cursor: "pointer",
fontSize: "16px"
}}
>
🗑
</button>

<div style={{ fontSize: "22px", color: "var(--text-secondary)" }}>
›
</div>

</div>

</div>

))}

</div>

</div>

  );

}