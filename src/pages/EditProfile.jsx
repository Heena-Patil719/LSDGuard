import {useState,useEffect} from "react";
import {useNavigate} from "react-router-dom";

export default function EditProfile(){

const navigate=useNavigate();
const user=JSON.parse(localStorage.getItem("user"));

const [form,setForm]=useState({
name:"",
mobile:"",
email:"",
location:"",
role:"Farmer"
});

const [photo,setPhoto]=useState(null);
const [preview,setPreview]=useState(null);

useEffect(()=>{

if(user){

setForm({
name:user.name || "",
mobile:user.mobile || "",
email:user.email || "",
location:user.location || "",
role:user.role || "Farmer"
});

if(user.profileImage){
setPreview(`http://localhost:3000/uploads/${user.profileImage}`);
}

}

},[]);

const handlePhoto=(e)=>{
const file=e.target.files[0];
setPhoto(file);
setPreview(URL.createObjectURL(file));
};

const handleSave = async () => {

  const formData = new FormData();

  Object.keys(form).forEach(key => {
    formData.append(key, form[key]);
  });

  if(photo){
    formData.append("profileImage", photo);
  }

  try{

    const res = await fetch(`http://localhost:3000/api/user/update/${user._id}`,{
      method:"PUT",
      body:formData
    });

    const data = await res.json();

    if(!res.ok){
      console.error(data);
      alert(data.message || "Update Failed");
      return;
    }

    localStorage.setItem("user", JSON.stringify(data));

    alert("✅ Profile Updated");

    navigate("/home");

  }catch(err){
    console.error(err);
    alert("Server Error");
  }

};

return(

<div style={styles.container}>

<div style={styles.card}>

<h2 style={styles.title}>Edit Profile</h2>

<div style={styles.avatarContainer}>

{preview?(
<img
src={preview}
style={styles.avatar}
/>
):(
<div style={styles.avatarPlaceholder}>👨‍🌾</div>
)}

<label style={styles.uploadBtn}>
Change Photo
<input type="file" hidden onChange={handlePhoto}/>
</label>

</div>

<div style={styles.inputGroup}>

<label>Name</label>
<input
style={styles.input}
value={form.name}
onChange={e=>setForm({...form,name:e.target.value})}
/>

</div>

<div style={styles.inputGroup}>

<label>Mobile</label>
<input
style={styles.input}
value={form.mobile}
onChange={e=>setForm({...form,mobile:e.target.value})}
/>

</div>

<div style={styles.inputGroup}>

<label>Email</label>
<input
style={styles.input}
value={form.email}
onChange={e=>setForm({...form,email:e.target.value})}
/>

</div>

<div style={styles.inputGroup}>

<label>Village</label>
<input
style={styles.input}
value={form.location}
onChange={e=>setForm({...form,location:e.target.value})}
/>

</div>

<button style={styles.saveBtn} onClick={handleSave}>
💾 Save Profile
</button>

</div>

</div>

);

}

const styles={

container:{
height:"100vh",
background:"var(--background)",
display:"flex",
justifyContent:"center",
alignItems:"center",
padding:"20px"
},

card:{
width:"100%",
maxWidth:"380px",
background:"var(--card)",
padding:"25px",
borderRadius:"20px",
boxShadow:"0 10px 30px rgba(0,0,0,0.1)"
},

title:{
textAlign:"center",
marginBottom:"20px"
},

avatarContainer:{
display:"flex",
flexDirection:"column",
alignItems:"center",
marginBottom:"20px"
},

avatar:{
width:"90px",
height:"90px",
borderRadius:"50%",
objectFit:"cover",
border:"3px solid #2fb765"
},

avatarPlaceholder:{
width:"90px",
height:"90px",
borderRadius:"50%",
background:"#2fb765",
display:"flex",
justifyContent:"center",
alignItems:"center",
fontSize:"35px",
color:"white"
},

uploadBtn:{
marginTop:"10px",
fontSize:"13px",
color:"#2fb765",
cursor:"pointer"
},

inputGroup:{
marginBottom:"15px",
display:"flex",
flexDirection:"column"
},

input:{
padding:"12px",
borderRadius:"10px",
border:"1px solid #ddd",
marginTop:"5px",
fontSize:"14px"
},

saveBtn:{
marginTop:"15px",
width:"100%",
padding:"14px",
borderRadius:"12px",
border:"none",
background:"#2fb765",
color:"white",
fontWeight:"600",
fontSize:"16px",
cursor:"pointer"
}

};