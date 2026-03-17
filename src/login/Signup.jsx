import React, { useState, useEffect } from "react";
import "./login.css";
import signupImg from "../images/signup.png";
import google from "../images/google.png";
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from "firebase/auth";
import { auth, provider } from "../firebase";
import emailjs from "@emailjs/browser";
import { useNavigate } from "react-router-dom";

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    email: "",
    village: "",
    role: "Farmer",
  });

  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [otpTimer, setOtpTimer] = useState(60);
  const [showResend, setShowResend] = useState(false);

  // 🔐 UI-only password state (already present – unchanged)
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();
  const isValidPassword = (password) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(password);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      console.log("GPS:", pos.coords.latitude, pos.coords.longitude);
    });
  }, []);

useEffect(() => {
  getRedirectResult(auth).then((result) => {
    if (result?.user) {
      setForm((prev) => ({
        ...prev,
        name: result.user.displayName || "",
        email: result.user.email || "",
      }));
      // DO NOT auto-verify OTP
    }
  });
}, []);

  useEffect(() => {
  let interval;

  if (otpSent && otpTimer > 0) {
    interval = setInterval(() => {
      setOtpTimer((prev) => prev - 1);
    }, 1000);
  }

  if (otpTimer === 0) {
    setShowResend(true);
  }

  return () => clearInterval(interval);
}, [otpSent, otpTimer]);

  const googleSignup = async () => {
    if (window.innerWidth < 768) {
      await signInWithRedirect(auth, provider);
    } else {
      const result = await signInWithPopup(auth, provider);
      setForm((prev) => ({
        ...prev,
        name: result.user.displayName,
        email: result.user.email,
      }));
      setOtpVerified(true);
    }
  };

  const getLocation = () => {
    if (!navigator.geolocation) {
      alert("Location not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
          );
          const data = await res.json();

          const area =
            data.address.suburb ||
            data.address.neighbourhood ||
            data.address.village ||
            data.address.town ||
            data.address.city ||
            "";

          const city = data.address.city || data.address.town || "";

          setForm((prev) => ({
            ...prev,
            village: `${area}${city ? ", " + city : ""}`,
          }));
        } catch {
          alert("Unable to fetch location");
        }
      },
      () => alert("Location permission denied"),
    );
  };

  const handleNameChange = (e) => {
    setForm({
      ...form,
      name: e.target.value.replace(/[^A-Za-z\s]/g, ""),
    });
  };

  const handleMobileChange = (e) => {
    setForm({
      ...form,
      mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
    });
  };

  const handleEmailChange = (e) => {
    setForm({ ...form, email: e.target.value });
  };

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const sendOtp = () => {
  if (
    !form.name ||
    !form.mobile ||
    !form.village ||
    !form.email ||
    !isValidEmail(form.email)
  ) {
    alert("Please fill all required fields correctly");
    return;
  }

  const newOtp = Math.floor(100000 + Math.random() * 900000).toString();

  setGeneratedOtp(newOtp);
  setOtpSent(true);
  setOtpTimer(60);
  setShowResend(false);   // 🔥 Reset resend button
  setOtp("");             // 🔥 Clear old OTP input

  emailjs.send(
    "service_mj99z0u",
    "template_zui8h1l",
    {
      to_email: form.email,
      to_name: form.name || "User",
      otp: newOtp,
    },
    "DQtGufAKcu7qTOoOA"
  );
};

const verifyOtp = () => {
  if (otp.trim() === generatedOtp) {
    setOtpVerified(true);
    setOtpSent(false); // VERY IMPORTANT
    alert("OTP verified successfully");
  } else {
    alert("Invalid OTP");
  }
};


  const handleSignup = async () => {

    if (!otpVerified) {
  alert("Please verify OTP first");
  return;
}

    if (!password || !confirmPassword) {
      alert("Please enter password");
      return;
    }

    if (!isValidPassword(password)) {
      alert(
        "Password must contain:\n• Minimum 8 characters\n• One uppercase\n• One lowercase\n• One number\n• One special character",
      );
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const userData = {
      name: form.name,
      mobile: form.mobile,
      email: form.email,
      location: form.village,
      role: form.role,
      password: password,
    };

    try {
      const res = await fetch("http://localhost:3000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      const data = await res.json();

      if (res.ok) {
  alert("Account created successfully");

  // optional: auto login
  localStorage.setItem("user", JSON.stringify(userData));

  navigate("/login");
}
 else {
        alert(data.message);
      }
    } catch {
      alert("Server error");
    }
  };

  console.log("otpVerified:", otpVerified);
console.log("OTP SENT:", otpSent);
console.log("OTP VERIFIED:", otpVerified);

  return (
    <div className="login-screen">
      <div className="login-container">
        <img src={signupImg} className="top-img" alt="signup" />
        <h1>Create Account</h1>

        <div className="card">
          <input
            placeholder="Full Name"
            value={form.name}
            onChange={handleNameChange}
          />

          <input
            placeholder="Mobile Number"
            value={form.mobile}
            onChange={handleMobileChange}
            maxLength={10}
          />

          <input
            placeholder="Email"
            value={form.email}
            onChange={handleEmailChange}
            style={{
              borderColor: form.email && !isValidEmail(form.email) ? "red" : "",
            }}
          />

          <div className="location-box">
            <input
              placeholder="Village / Area"
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
            />
            <button type="button" className="loc-btn" onClick={getLocation}>
              Use My Location
            </button>
          </div>

          <select
            className="role-select"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="">Select Role</option>
            <option value="Farmer">Farmer</option>
            <option value="Vet">Vet</option>
          </select>
{/* VERIFY WITH OTP BUTTON */}
{/* STEP 1 — Send OTP */}
{!otpSent && !otpVerified && (
  <button type="button" className="signin-btn" onClick={sendOtp}>
    Verify With OTP
  </button>
)}

{/* STEP 2 — Enter & Verify OTP */}
{otpSent && !otpVerified && (
  <>
    <input
      placeholder="Enter OTP"
      value={otp}
      onChange={(e) => setOtp(e.target.value)}
    />

    <p style={{ fontSize: "13px", color: "gray" }}>
      Time remaining: {otpTimer}s
    </p>

    {showResend && (
      <button type="button" className="signin-btn" onClick={sendOtp}>
        Resend OTP
      </button>
    )}

    <button type="button" className="signin-btn" onClick={verifyOtp}>
      Verify OTP
    </button>
  </>
)}

          {otpVerified && (
            <>
<div className="password-field">
  <input
    type={showPassword ? "text" : "password"}
    placeholder="Create Password"
    value={password}
    onChange={(e) => {
      setPassword(e.target.value);
      setPasswordTouched(true);
    }}
  />

  <span
    className="toggle-eye"
    onClick={() => setShowPassword(!showPassword)}
  >
    {showPassword ? "🙈" : "👁"}
  </span>
</div>


              {/* ✅ Password rules shown ONLY when user starts typing */}
              {passwordTouched && !isValidPassword(password) && (
                <div
                  style={{
                    fontSize: "12px",
                    color: "red",

                    fontStyle: "italic",
                    textAlign: "justify",
                    lineHeight: "1.6",
                    marginBottom: "10px",
                  }}
                >
                  • Minimum 8 characters
                  <br />
                  • At least one uppercase letter
                  <br />
                  • At least one lowercase letter
                  <br />
                  • At least one number
                  <br />• At least one special character
                </div>
              )}
<div className="password-field">
  <input
    type={showConfirmPassword ? "text" : "password"}
    placeholder="Confirm Password"
    value={confirmPassword}
    onChange={(e) => {
      setConfirmPassword(e.target.value);
      setConfirmTouched(true);
    }}
  />

  <span
    className="toggle-eye"
    onClick={() =>
      setShowConfirmPassword(!showConfirmPassword)
    }
  >
    {showConfirmPassword ? "🙈" : "👁"}
  </span>
</div>


              {/* ✅ Live mismatch check BELOW confirm field */}
              {confirmTouched && password !== confirmPassword && (
                <p style={{ fontSize: "12px", color: "red" }}>
                  Password does not match, re-enter password
                </p>
              )}
            </>
          )}

          <button type="button" className="google-btn" onClick={googleSignup}>
            <img src={google} alt="google" /> Continue with Google
          </button>
{otpVerified && (
  <button type="button" className="signup-btn" onClick={handleSignup}>
    Sign-Up
  </button>
)}

<p className="auth-switch">
  Already have an account? Login
</p>

          
        </div>
      </div>
    </div>
  );
}