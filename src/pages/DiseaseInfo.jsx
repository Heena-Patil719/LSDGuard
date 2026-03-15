import React from "react";
import { useNavigate } from "react-router-dom";

export default function DiseaseInfo(){

const navigate = useNavigate();

return(

<div style={styles.container}>

{/* HEADER */}

<div style={styles.header}>

<button
style={styles.backBtn}
onClick={()=>navigate(-1)}
>
←
</button>

<div>
<h2 style={{margin:0}}>Disease Information</h2>
<p style={styles.subtitle}>Lumpy Skin Disease</p>
</div>

</div>

<div style={styles.content}>


{/* ALERT */}

<div style={styles.alert}>
⚠ Early detection helps prevent severe infection and protects your cattle.
</div>


{/* OVERVIEW */}

<div style={styles.card}>

<h3 style={styles.cardTitle}>🐄 What is Lumpy Skin Disease?</h3>

<p style={styles.paragraph}>
Lumpy Skin Disease (LSD) is a contagious viral disease affecting cattle.
It is caused by the Lumpy Skin Disease Virus (LSDV). The virus spreads
mainly through insects such as mosquitoes, ticks, and flies.
</p>

<p style={styles.paragraph}>
The disease causes fever, skin nodules, weakness and reduced milk
production, leading to serious economic losses for farmers.
</p>

</div>


{/* SYMPTOMS */}

<div style={styles.card}>

<h3 style={styles.cardTitle}>⚠ Common Symptoms</h3>

<div style={styles.symptomsGrid}>

<div style={styles.symptom}>🌡 Fever</div>
<div style={styles.symptom}>🥛 Milk drop</div>
<div style={styles.symptom}>🐄 Skin nodules</div>
<div style={styles.symptom}>😞 Weakness</div>
<div style={styles.symptom}>👀 Watery eyes</div>
<div style={styles.symptom}>🤧 Nasal discharge</div>

</div>

</div>


{/* STAGES */}

<div style={styles.card}>

<h3 style={styles.cardTitle}>🦠 Disease Stages</h3>

<div style={styles.stage}>
<b>Stage 1 – Incubation</b>
<p>Virus enters the body but symptoms are not visible.</p>
</div>

<div style={styles.stage}>
<b>Stage 2 – Early Infection</b>
<p>Fever begins with watery eyes and nasal discharge.</p>
</div>

<div style={styles.stage}>
<b>Stage 3 – Skin Nodules</b>
<p>Round lumps appear on neck, legs and back.</p>
</div>

<div style={styles.stage}>
<b>Stage 4 – Severe Stage</b>
<p>Wounds may become infected and cattle may lose weight.</p>
</div>

<div style={styles.stage}>
<b>Stage 5 – Recovery</b>
<p>Nodules dry and fall off but scars may remain.</p>
</div>

</div>


{/* PREVENTION */}

<div style={styles.card}>

<h3 style={styles.cardTitle}>🛡 Prevention</h3>

<ul style={styles.list}>
<li>Vaccinate cattle regularly</li>
<li>Control mosquitoes and flies</li>
<li>Isolate infected animals</li>
<li>Maintain clean cattle shelters</li>
<li>Consult a veterinarian immediately</li>
</ul>

</div>


{/* AWARENESS */}

<div style={styles.card}>

<h3 style={styles.cardTitle}>📷 Awareness</h3>

<p style={styles.paragraph}>
If you notice unusual skin lumps, fever, or reduced milk production,
scan the cow using LSDGuard to detect possible infection early.
</p>
</div>

</div>

</div>

);

}

const styles = {

container:{
maxWidth:"420px",
margin:"auto",
background:"var(--background)",
minHeight:"100vh",
fontFamily:"sans-serif",
color:"var(--text)"
},

header:{
background:"linear-gradient(135deg,#22c55e,#16a34a)",
color:"#fff",
padding:"20px",
display:"flex",
alignItems:"center",
gap:"12px",
boxShadow:"0 6px 20px rgba(0,0,0,0.15)"
},

paragraph:{
textAlign:"justify",
textJustify:"inter-word",
lineHeight:"1.7"
},
backBtn:{
background:"rgba(255,255,255,0.2)",
border:"none",
color:"#fff",
padding:"6px 10px",
borderRadius:"8px",
fontSize:"16px",
cursor:"pointer"
},

subtitle:{
margin:0,
fontSize:"13px",
opacity:0.9
},

content:{
padding:"18px",
display:"flex",
flexDirection:"column",
gap:"18px"
},

alert:{
background:"linear-gradient(135deg,#fde68a,#facc15)",
color:"#92400e",
padding:"14px",
borderRadius:"12px",
fontSize:"14px",
fontWeight:"500",
boxShadow:"0 4px 10px rgba(0,0,0,0.05)"
},

card:{
background:"var(--card)",
padding:"18px",
borderRadius:"16px",
boxShadow:"0 6px 16px rgba(0,0,0,0.08)",
fontSize:"14px",
lineHeight:"1.6"
},

cardTitle:{
marginBottom:"12px"
},

symptomsGrid:{
display:"grid",
gridTemplateColumns:"1fr 1fr",
gap:"12px",
marginTop:"10px"
},

symptom:{
background:"var(--input)",
padding:"10px",
borderRadius:"10px",
fontSize:"13px",
display:"flex",
alignItems:"center",
gap:"6px"
},

stage:{
borderLeft:"4px solid #22c55e",
paddingLeft:"12px",
marginBottom:"14px"
},

list:{
paddingLeft:"18px"
}

};