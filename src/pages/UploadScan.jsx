import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function UploadScan() {

const navigate = useNavigate();
const { cowId } = useParams();
const alertShown = useRef(false);

useEffect(() => {
if (!alertShown.current) {
alert(
"You can upload any 3 images from the available views.\n\nUploading more images improves scan accuracy."
);
alertShown.current = true;
}
}, []);

const [images,setImages] = useState({
side:null,
neck:null,
back:null,
legs:null,
under:null
});

const [previewImage,setPreviewImage] = useState(null);

const [checklist,setChecklist] = useState({
daylight:false,
centered:false,
clear:false
});

const uploadedCount = Object.values(images).filter(Boolean).length;
const checklistCompleted = Object.values(checklist).every(Boolean);

/* HANDLE INPUT FILE */
const handleUpload=(e,part)=>{
const file=e.target.files[0];
if(!file) return;

setImages(prev=>({
...prev,
[part]:file
}));
};

/* HANDLE DRAG FILE */
const handleDrop=(e,part)=>{
e.preventDefault();
const file = e.dataTransfer.files[0];
if(!file) return;

setImages(prev=>({
...prev,
[part]:file
}));
};

const removeImage=(part)=>{
setImages(prev=>({
...prev,
[part]:null
}));
};

const handleScan = async () => {

if(uploadedCount >= 3 && checklistCompleted){

const formData = new FormData();

formData.append("cowId",cowId);

Object.keys(images).forEach(key=>{
if(images[key]) formData.append(key,images[key]);
});

formData.append("daylight",checklist.daylight);
formData.append("centered",checklist.centered);
formData.append("clear",checklist.clear);

try{

await fetch("http://localhost:5000/api/scan/upload",{
method:"POST",
body:formData
});

alert("Scan uploaded successfully");
navigate("/home");

}catch(err){

console.log(err);
alert("Upload failed");

}

}

};

return(

<div style={styles.container}>

<div style={styles.header}>

<button
style={styles.backBtn}
onClick={()=>navigate(-1)}
>
←
</button>

<h2 style={{margin:0}}>Upload Cow Images</h2>

</div>

<div style={styles.list}>

<UploadTile
title="Side View"
image={images.side}
onChange={(e)=>handleUpload(e,"side")}
onDrop={(e)=>handleDrop(e,"side")}
onRemove={()=>removeImage("side")}
onPreview={(img)=>setPreviewImage(img)}
/>

<UploadTile
title="Neck"
image={images.neck}
onChange={(e)=>handleUpload(e,"neck")}
onDrop={(e)=>handleDrop(e,"neck")}
onRemove={()=>removeImage("neck")}
onPreview={(img)=>setPreviewImage(img)}
/>

<UploadTile
title="Back"
image={images.back}
onChange={(e)=>handleUpload(e,"back")}
onDrop={(e)=>handleDrop(e,"back")}
onRemove={()=>removeImage("back")}
onPreview={(img)=>setPreviewImage(img)}
/>

<UploadTile
title="Legs"
image={images.legs}
onChange={(e)=>handleUpload(e,"legs")}
onDrop={(e)=>handleDrop(e,"legs")}
onRemove={()=>removeImage("legs")}
onPreview={(img)=>setPreviewImage(img)}
/>

<UploadTile
title="Under"
optional
image={images.under}
onChange={(e)=>handleUpload(e,"under")}
onDrop={(e)=>handleDrop(e,"under")}
onRemove={()=>removeImage("under")}
onPreview={(img)=>setPreviewImage(img)}
/>

</div>

{/* CHECKLIST */}

<div style={styles.card}>

<h3 style={{marginBottom:14}}>Checklist</h3>

<label style={styles.checkRow}>
<span style={styles.checkText}>Daylight</span>
<input
type="checkbox"
checked={checklist.daylight}
onChange={(e)=>
setChecklist({...checklist,daylight:e.target.checked})
}
/>
</label>

<label style={styles.checkRow}>
<span style={styles.checkText}>Cow centered</span>
<input
type="checkbox"
checked={checklist.centered}
onChange={(e)=>
setChecklist({...checklist,centered:e.target.checked})
}
/>
</label>

<label style={styles.checkRow}>
<span style={styles.checkText}>Clear skin</span>
<input
type="checkbox"
checked={checklist.clear}
onChange={(e)=>
setChecklist({...checklist,clear:e.target.checked})
}
/>
</label>

</div>

<p style={styles.counter}>
Uploaded {uploadedCount} / 3 images required
</p>

<button
style={{
...styles.uploadBtn,
background:
uploadedCount>=3 && checklistCompleted
? "#2fb765"
: "#d1d5db"
}}
disabled={uploadedCount<3 || !checklistCompleted}
onClick={handleScan}
>

{uploadedCount < 3
? `Upload ${3-uploadedCount} more image(s)`
: !checklistCompleted
? "Complete checklist"
: "Upload & Scan"}

</button>

{previewImage && (

<div
style={styles.modal}
onClick={()=>setPreviewImage(null)}
>

<img
src={previewImage}
style={styles.modalImage}
alt="preview"
/>

<button
style={styles.modalClose}
onClick={()=>setPreviewImage(null)}
>
×
</button>

</div>

)}

</div>

);

}

/* UPLOAD TILE */

function UploadTile({
title,
optional,
image,
onChange,
onDrop,
onRemove,
onPreview
}){

return(

<div style={styles.card}>

<div style={styles.tileHeader}>

<span>{title}</span>

{optional && (
<span style={styles.optional}>
Optional
</span>
)}

</div>

<label
style={styles.uploadBox}
onDragOver={(e)=>e.preventDefault()}
onDrop={onDrop}
>

<input
type="file"
accept="image/*"
style={{display:"none"}}
onChange={onChange}
/>

{image ? (

<div style={styles.previewContainer}>

<img
src={URL.createObjectURL(image)}
alt="preview"
style={styles.preview}
onClick={(e)=>{
e.preventDefault();
onPreview(URL.createObjectURL(image));
}}
/>

<button
type="button"
style={styles.removeBtn}
onClick={(e)=>{
e.preventDefault();
onRemove();
}}
>
×
</button>

</div>

) : (

<div style={styles.uploadContent}>

<span style={styles.plus}>+</span>

<span style={styles.uploadText}>
Upload or Drag Image
</span>

</div>

)}

</label>

</div>

);

}

/* STYLES */

const styles={

container:{
maxWidth:"520px",
margin:"auto",
padding:"20px",
background:"#ecfdf5",
minHeight:"100vh",
fontFamily:"sans-serif"
},

header:{
display:"flex",
alignItems:"center",
gap:"10px",
marginBottom:"20px"
},

backBtn:{
border:"none",
background:"#e8f5ec",
padding:"8px 12px",
borderRadius:"8px",
cursor:"pointer",
fontSize:"18px"
},

list:{
display:"flex",
flexDirection:"column",
gap:"14px",
marginBottom:"20px"
},

card:{
background:"#fff",
padding:"16px",
borderRadius:"14px",
boxShadow:"0 4px 10px rgba(0,0,0,0.05)"
},

tileHeader:{
display:"flex",
justifyContent:"space-between",
marginBottom:"10px",
fontWeight:"600"
},

optional:{
fontSize:"12px",
color:"#6b7280"
},

uploadBox:{
border:"2px dashed #d1d5db",
borderRadius:"12px",
height:"140px",
display:"flex",
alignItems:"center",
justifyContent:"center",
background:"#fafafa",
cursor:"pointer"
},

uploadContent:{
display:"flex",
flexDirection:"column",
alignItems:"center",
gap:"6px",
color:"#6b7280"
},

plus:{
fontSize:"28px"
},

uploadText:{
fontSize:"13px"
},

previewContainer:{
position:"relative",
width:"100%",
height:"140px"
},

preview:{
width:"100%",
height:"140px",
objectFit:"cover",
borderRadius:"10px"
},

removeBtn:{
position:"absolute",
top:"8px",
right:"8px",
background:"#ef4444",
color:"#fff",
border:"none",
borderRadius:"50%",
width:"26px",
height:"26px",
display:"flex",
alignItems:"center",
justifyContent:"center",
cursor:"pointer"
},

/* FIXED CHECKBOX ALIGNMENT */

checkRow:{
display:"grid",
gridTemplateColumns:"1fr 30px",
alignItems:"center",
background:"#f3f4f6",
padding:"12px 16px",
borderRadius:"10px",
marginBottom:"10px",
fontSize:"14px"
},

checkText:{
fontWeight:"500"
},

counter:{
textAlign:"center",
marginBottom:"12px",
color:"#6b7280"
},

uploadBtn:{
width:"100%",
padding:"14px",
border:"none",
borderRadius:"12px",
fontSize:"16px",
fontWeight:"600",
cursor:"pointer"
},

modal:{
position:"fixed",
top:0,
left:0,
width:"100%",
height:"100%",
background:"rgba(0,0,0,0.8)",
display:"flex",
justifyContent:"center",
alignItems:"center",
zIndex:1000
},

modalImage:{
maxWidth:"90%",
maxHeight:"90%",
borderRadius:"10px"
},

modalClose:{
position:"absolute",
top:"20px",
right:"30px",
fontSize:"32px",
background:"none",
border:"none",
color:"#fff",
cursor:"pointer"
}

};