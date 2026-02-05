import React, { useState, useEffect } from "react";
import "./login.css";
import signupImg from "../images/signup.png";
import google from "../images/google.png";
import { signInWithPopup, signInWithRedirect, getRedirectResult } from "firebase/auth";

import { auth, provider } from "../firebase";
import Autocomplete from "react-google-autocomplete";

export default function Signup() {

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    email: "",
    village: "",
    role: "Farmer"
  });

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(pos => {
      console.log("GPS:", pos.coords.latitude, pos.coords.longitude);
    });
  }, []);
  useEffect(() => {
  getRedirectResult(auth).then((result) => {
    if (result?.user) {
      setForm(prev => ({
        ...prev,
        name: result.user.displayName,
        email: result.user.email
      }));
    }
  });
}, []);


const googleSignup = async () => {
  if (window.innerWidth < 768) {
    // Mobile → redirect
    await signInWithRedirect(auth, provider);
  } else {
    // Desktop → popup
    const result = await signInWithPopup(auth, provider);
    setForm(prev => ({
      ...prev,
      name: result.user.displayName,
      email: result.user.email
    }));
  }
};
    const getLocation = () => {
  if (!navigator.geolocation) {
    alert("Location not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(async (pos) => {

    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
      );

      const data = await res.json();

      const area =
        data.address.suburb ||
        data.address.neighbourhood ||
        data.address.village ||
        data.address.town ||
        data.address.city ||
        "";

      const city =
        data.address.city ||
        data.address.town ||
        "";

      setForm(prev => ({
        ...prev,
        village: `${area}${city ? ", " + city : ""}`
      }));

    } catch (err) {
      console.log(err);
      alert("Unable to fetch location");
    }

  }, () => {
    alert("Location permission denied");
  });
};

  return (
    <div className="login-screen">

      <div className="login-container">

        <img src={signupImg} className="top-img"/>

        <h1>Create Account</h1>

        <div className="card">

          <input placeholder="Full Name"
            onChange={e=>setForm({...form,name:e.target.value})}/>

          <input placeholder="Mobile Number"
            onChange={e=>setForm({...form,mobile:e.target.value})}/>

          <input placeholder="Email"
            onChange={e=>setForm({...form,email:e.target.value})}/>
<div className="location-box">

<input
  placeholder="Village / Area"
  value={form.village}
  onChange={e=>setForm({...form,village:e.target.value})}
/>

<button
  type="button"
  className="loc-btn"
  onClick={getLocation}>
  Use My Location
</button>

</div>



<select
  className="role-select"
  value={form.role}
  onChange={e => setForm({ ...form, role: e.target.value })}
>

  <option value="">Select Role</option>
  <option value="Farmer">Farmer</option>
  <option value="Vet">Vet</option>

</select>



<button className="signin-btn">
  Verify With OTP
</button>

<button className="google-btn" onClick={googleSignup}>
  <img src={google}/>
  Continue with Google
</button>

<div className="divider">
  <span></span>
  <p>Have an account?</p>
  <span></span>
</div>

<button
  className="signup-btn"
  onClick={()=>window.location.href="/login"}>
  Login
</button>

        </div>

      </div>

    </div>
  );
}
