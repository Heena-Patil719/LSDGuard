import React from "react";
import { Menu, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ViewAllCows from "./ViewAllCows";
import HamburgerDrawer from "./HamburgerDrawer";

export default function Home() {

const [userName, setUserName] = useState("");
const [user, setUser] = useState(null);
const navigate = useNavigate();
const [showCows, setShowCows] = useState(false);
const [cows, setCows] = useState([]);
const [selectedCow, setSelectedCow] = useState(null);
const [drawerOpen,setDrawerOpen] = useState(false);

useEffect(() => {

const storedUser = localStorage.getItem("user");

if (storedUser) {
const parsedUser = JSON.parse(storedUser);

setUser(parsedUser);        // added
setUserName(parsedUser.name);

fetch(`http://localhost:3000/api/cow/user/${parsedUser._id}`)
.then((res) => res.json())
.then((data) => {
  console.log("Cows from API:", data);   // ADD THIS
setCows(Array.isArray(data) ? data : []);
})
.catch(() => {
setCows([]);
});
}

}, []);

return (

<div style={styles.container}>

<div style={styles.header}>

<div style={styles.headerLeft}>
<div style={styles.logoCircle}>🐄</div>

<div>
<h2 style={{ margin: 0, color: "white" }}>LSDGuard</h2>
</div>

</div>

<div style={styles.headerIcons}>
<Bell size={20} color="white" />
<Menu size={24} color="white" onClick={()=>setDrawerOpen(true)} />
</div>

</div>

<div style={styles.body}>

<div style={styles.statsRow}>
<StatCard title="Total Scans" value="0" />
<StatCard title="This Week" value="0" />
<StatCard title="Day Streak" value="0" />
</div>

<div style={styles.card}>

<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
<span style={{ fontSize: "18px" }}>📈</span>
<h3 style={{ margin: 0, fontSize: "16px" }}>Cattle Health Overview</h3>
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

{selectedCow ? (

<div style={styles.cowProfileCard}>

<div style={styles.cowHeader}>

<img
src={`http://localhost:3000/uploads/${selectedCow?.photo || "default.jpg"}`}
alt="cow"
style={styles.cowAvatar}
/>

<div>

<h3 style={styles.cowTitle}>
{selectedCow.cowName}
</h3>

<p style={styles.cowSubtitle}>
{selectedCow.gender} • {selectedCow.ageYears}y {selectedCow.ageMonths}m
</p>

<span style={styles.healthBadge}>
🟢 Healthy
</span>

</div>

</div>

<div style={styles.metricRow}>

<div style={styles.metricCard}>
<div style={styles.metricValue}>{selectedCow.milkProduction}</div>
<div style={styles.metricLabel}>🥛 Liter of Milk / day</div>
</div>

<div style={styles.metricCard}>
<div style={styles.metricValue}>{selectedCow.vaccinationsDone}</div>
<div style={styles.metricLabel}>💉 Vaccinated</div>
</div>

<div style={styles.metricCard}>
<div style={styles.metricValue}>{selectedCow.vaccinationsPending}</div>
<div style={styles.metricLabel}>⏳ Pending</div>
</div>

</div>

<div style={styles.infoSection}>

<p><strong>👩 Owner:</strong> {selectedCow.ownerName}</p>

<p>
<strong>📅 Date of Birth:</strong>{" "}
{selectedCow?.dateOfBirth
? new Date(selectedCow.dateOfBirth).toLocaleDateString()
: "N/A"}
</p>

<p>
<strong>📅 Added On:</strong>{" "}
{selectedCow?.createdAt
? new Date(selectedCow.createdAt).toLocaleDateString()
: "N/A"}
</p>

<p>
<strong>🔄 Last Updated:</strong>{" "}
{selectedCow?.updatedAt
? new Date(selectedCow.updatedAt).toLocaleDateString()
: "N/A"}
</p>

</div>

</div>

) : (

<div style={{
textAlign: "center",
marginTop: "20px",
color: "var(--text-secondary)"
}}>
<div style={{ fontSize: "40px" }}>🐄</div>
<p>No cow selected. Choose one from dropdown.</p>
</div>

)}

<div style={styles.cowActions}>

<button style={styles.primaryBtn} onClick={() => navigate("/add-cow")}>
➕ Add New Cow
</button>

<button style={styles.secondaryBtn} onClick={() => navigate("/cows")}>
📋 View All Cows
</button>

</div>

</div>

<div style={styles.card}>
<h3>📈 Weekly Activity</h3>
<div style={styles.graphPlaceholder}></div>
</div>

<div style={styles.quickActions}>

<h3 style={{ color: "white" }}>Quick Actions</h3>

<button
style={{
...styles.actionBtn,
opacity: selectedCow ? 1 : 0.5,
cursor: selectedCow ? "pointer" : "not-allowed"
}}
disabled={!selectedCow}
onClick={() => {
if (selectedCow) {
navigate(`/scan/${selectedCow._id}`);
}
}}
>
🐄 Start New Scan
</button>

<button style={styles.actionBtn}>
🗺️ Check Outbreak Map
</button>

</div>

<p style={styles.footerText}>
Early detection saves cattle.
</p>

{showCows && (
<ViewAllCows onClose={() => setShowCows(false)} />
)}

</div>

<HamburgerDrawer
open={drawerOpen}
onClose={()=>setDrawerOpen(false)}
userName={userName}
user={user}
/>

</div>

);
}

function StatCard({ title, value }) {
return (
<div style={styles.statCard}>
<div style={{ fontSize: "22px", fontWeight: "600" }}>{value}</div>
<div style={styles.statLabel}>{title}</div>
</div>
);
}

const styles = {

container:{
height:"100vh",
overflowY:"auto",
background:"var(--background)",
fontFamily:"sans-serif"
},

header:{
background:"#2fb765",
padding:"20px",
display:"flex",
justifyContent:"space-between",
alignItems:"center"
},

headerLeft:{
display:"flex",
alignItems:"center",
gap:"12px"
},

logoCircle:{
width:"45px",
height:"45px",
borderRadius:"50%",
background:"white",
display:"flex",
justifyContent:"center",
alignItems:"center",
fontSize:"20px"
},

headerIcons:{
display:"flex",
gap:"15px",
alignItems:"center"
},
cowImage: {
  width: "100%",
  maxHeight: "200px",
  objectFit: "cover",
  borderRadius: "12px",
  marginBottom: "15px",
},

body:{
padding:"20px"
},

statsRow:{
display:"flex",
justifyContent:"space-between",
gap:"10px",
marginBottom:"20px"
},

statCard:{
flex:1,
background:"var(--card)",
padding:"18px",
borderRadius:"16px",
textAlign:"center",
boxShadow:"0 6px 16px rgba(0,0,0,0.05)"
},

statLabel:{
fontSize:"13px",
color:"var(--text-secondary)",
marginTop:"6px"
},

card:{
background:"var(--card)",
padding:"24px",
borderRadius:"20px",
marginBottom:"20px",
boxShadow:"0 8px 20px rgba(0,0,0,0.06)"
},

dropdown:{
width:"100%",
padding:"10px",
marginTop:"15px",
borderRadius:"10px",
background:"var(--input)",
border:"1px solid #3c3434",
fontSize:"14px",
color:"var(--text)"
},

cowProfileCard:{
marginTop:"20px",
padding:"20px",
borderRadius:"16px",
background:"var(--card)"
},

cowHeader:{
display:"flex",
gap:"15px",
alignItems:"center",
marginBottom:"20px"
},

cowAvatar:{
width:"80px",
height:"80px",
borderRadius:"50%",
objectFit:"cover",
border:"3px solid #2fb765"
},

cowTitle:{
margin:0,
fontSize:"20px",
color:"var(--text)"
},

cowSubtitle:{
margin:"4px 0",
color:"var(--text-secondary)"
},

healthBadge:{
background:"#dcfce7",
color:"#15803d",
padding:"4px 10px",
borderRadius:"20px",
fontSize:"12px",
fontWeight:"600"
},

metricRow:{
display:"flex",
justifyContent:"space-between",
gap:"10px",
marginBottom:"20px"
},

metricCard:{
flex:1,
background:"var(--card)",
padding:"12px",
borderRadius:"12px",
textAlign:"center",
boxShadow:"0 4px 10px rgba(0,0,0,0.05)"
},

metricValue:{
fontSize:"18px",
fontWeight:"700",
color:"var(--text)"
},

metricLabel:{
fontSize:"12px",
color:"var(--text-secondary)"
},

infoSection:{
background:"var(--card)",
padding:"15px",
borderRadius:"12px",
fontSize:"14px",
lineHeight:"1.8",
boxShadow:"0 4px 10px rgba(0,0,0,0.05)"
},

cowActions:{
display:"flex",
gap:"10px",
marginTop:"20px"
},

primaryBtn:{
flex:1,
padding:"12px",
borderRadius:"12px",
border:"none",
background:"#2fb765",
color:"white",
fontWeight:"600",
cursor:"pointer"
},

secondaryBtn:{
flex:1,
padding:"12px",
borderRadius:"12px",
border:"1px solid #2fb765",
background:"var(--card)",
color:"#2fb765",
fontWeight:"600",
cursor:"pointer"
},

graphPlaceholder:{
height:"120px",
background:"var(--input)",
borderRadius:"10px",
marginTop:"10px"
},

quickActions:{
background:"#2fb765",
padding:"20px",
borderRadius:"20px",
marginTop:"20px"
},

actionBtn:{
width:"100%",
padding:"14px",
borderRadius:"12px",
border:"none",
marginTop:"10px",
fontSize:"15px",
fontWeight:"600",
cursor:"pointer",
background:"#5fd38a",
color:"white"
},

footerText:{
textAlign:"center",
marginTop:"20px",
color:"var(--text-secondary)"
}

};