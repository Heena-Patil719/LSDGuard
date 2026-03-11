import React from "react";
import { useNavigate } from "react-router-dom";

export default function HamburgerDrawer({ open, onClose, userName }) {

const navigate = useNavigate();

if (!open) return null;

const logout = () => {
localStorage.removeItem("user");
navigate("/login");
};

return (

<div style={styles.overlay} onClick={onClose}>

<div style={styles.drawer} onClick={(e)=>e.stopPropagation()}>

{/* PROFILE */}

<div style={styles.profileSection} onClick={()=>navigate("/profile")}>

<div style={styles.avatar}>👨‍🌾</div>

<div style={{flex:1}}>
<div style={{fontWeight:"600"}}>{userName}</div>
<div style={{fontSize:"12px",color:"#666"}}>Farmer Profile</div>
</div>

<div>✏</div>

</div>

{/* HEALTH MONITORING */}

<div style={styles.sectionTitle}>Health Monitoring</div>

<div style={styles.item} onClick={()=>navigate("/vaccination")}>
💉 Vaccination Tracker
</div>



<div style={styles.item} onClick={()=>navigate("/disease-info")}>
🦠 Disease Information
</div>


<div style={styles.item} onClick={()=>navigate("/notifications")}>
🔔 Notifications
</div>

{/* SETTINGS */}

<div style={styles.sectionTitle}>Settings</div>

<div style={styles.item}>🎨 Appearance</div>
<div style={styles.item}>🌐 Language</div>
<div style={styles.item}>🔐 Privacy & Data</div>

{/* HELP */}

<div style={styles.sectionTitle}>Help & Support</div>

<div style={styles.item}>📘 How to use scanner</div>
<div style={styles.item}>☎ Contact Support</div>
<div style={styles.item}>ℹ About LSDGuard</div>

{/* LOGOUT */}

<div style={styles.logout} onClick={logout}>
🚪 Logout
</div>

</div>

</div>

);

}

const styles = {

overlay:{
position:"fixed",
top:0,
left:0,
width:"100%",
height:"100%",
background:"rgba(0,0,0,0.3)",
zIndex:1000
},

drawer:{
width:"260px",
height:"100%",
background:"white",
padding:"20px"
},

profileSection:{
display:"flex",
alignItems:"center",
gap:"10px",
marginBottom:"20px",
cursor:"pointer"
},

avatar:{
width:"45px",
height:"45px",
borderRadius:"50%",
background:"#2fb765",
display:"flex",
alignItems:"center",
justifyContent:"center",
color:"white"
},

sectionTitle:{
marginTop:"10px",
marginBottom:"5px",
fontWeight:"600",
fontSize:"13px",
color:"#666"
},

item:{
padding:"8px 0",
cursor:"pointer",
fontSize:"14px"
},

logout:{
marginTop:"20px",
color:"red",
cursor:"pointer"
}

};