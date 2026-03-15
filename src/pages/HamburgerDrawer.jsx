import React from "react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function HamburgerDrawer({ open, onClose, userName, user }) {

const navigate = useNavigate();
const [showThemeModal,setShowThemeModal] = useState(false);

const changeTheme = (mode)=>{
document.body.setAttribute("data-theme",mode);
localStorage.setItem("theme",mode);
setShowThemeModal(false);
};

if (!open) return null;

const logout = () => {
localStorage.removeItem("user");
navigate("/login");
};

return (

<div style={styles.overlay} onClick={onClose}>

<div style={styles.drawer} onClick={(e)=>e.stopPropagation()}>

{/* PROFILE */}

<div style={styles.profileSection} onClick={()=>navigate("/edit-profile")}>

<div style={styles.avatar}>

{user?.profileImage ? (

<img
src={`http://localhost:5000/uploads/${user.profileImage}`}
alt="profile"
style={styles.avatarImg}
/>

) : (

"👨‍🌾"

)}

</div>

<div style={{flex:1}}>
<div style={{fontWeight:"600", color:"var(--text)"}}>
{userName}
</div>
<div style={{fontSize:"12px",color:"var(--text-secondary)"}}>
Farmer Profile
</div>
</div>

<div style={{color:"var(--text)",cursor:"pointer"}}>✏</div>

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

<div style={styles.item} onClick={()=>setShowThemeModal(true)}>
🎨 Appearance
</div>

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


{/* THEME MODAL */}

{showThemeModal && (

<div style={styles.modalOverlay}>

<div style={styles.modal}>

<h3 style={{marginBottom:"20px",color:"var(--text)"}}>
Select Theme
</h3>

<button
style={styles.themeBtn}
onClick={()=>changeTheme("light")}
>
☀ Light Theme
</button>

<button
style={styles.themeBtn}
onClick={()=>changeTheme("dark")}
>
🌙 Dark Theme
</button>

<button
style={styles.cancelBtn}
onClick={()=>setShowThemeModal(false)}
>
Cancel
</button>

</div>

</div>

)}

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
background:"var(--card)",
padding:"20px",
color:"var(--text)"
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
color:"white",
overflow:"hidden"
},

avatarImg:{
width:"100%",
height:"100%",
objectFit:"cover"
},

sectionTitle:{
marginTop:"10px",
marginBottom:"5px",
fontWeight:"600",
fontSize:"13px",
color:"var(--text-secondary)"
},

item:{
padding:"8px 0",
cursor:"pointer",
fontSize:"14px",
color:"var(--text)"
},

logout:{
marginTop:"20px",
color:"red",
cursor:"pointer"
},

/* THEME MODAL */

modalOverlay:{
position:"fixed",
top:0,
left:0,
width:"100%",
height:"100%",
background:"rgba(0,0,0,0.5)",
display:"flex",
justifyContent:"center",
alignItems:"center",
zIndex:2000
},

modal:{
background:"var(--card)",
padding:"25px",
borderRadius:"16px",
width:"260px",
textAlign:"center"
},

themeBtn:{
width:"100%",
padding:"12px",
marginBottom:"10px",
border:"none",
borderRadius:"10px",
background:"#2fb765",
color:"white",
fontWeight:"600",
cursor:"pointer"
},

cancelBtn:{
width:"100%",
padding:"10px",
border:"none",
borderRadius:"10px",
background:"#ccc",
cursor:"pointer"
}

};