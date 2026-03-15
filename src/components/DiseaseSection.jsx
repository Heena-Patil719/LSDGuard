import React from "react";

export default function DiseaseSection({ title, children }) {

return (

<div style={styles.card}>

<h2 style={styles.heading}>{title}</h2>

<div style={styles.content}>
{children}
</div>

</div>

);

}

const styles = {

card:{
background:"#ffffff",
padding:"20px",
borderRadius:"12px",
marginBottom:"20px",
boxShadow:"0 4px 10px rgba(0,0,0,0.05)"
},

heading:{
color:"#166534",
marginBottom:"10px"
},

content:{
fontSize:"15px",
lineHeight:"1.6"
}

};