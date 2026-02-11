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
import { useNavigate } from "react-router-dom";
import emailjs from "@emailjs/browser";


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
const navigate = useNavigate();

  // 🔐 UI-only password state (already present – unchanged)
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  
const [showPassword, setShowPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
        setOtpVerified(true);
      }
    });
  }, []);

  useEffect(() => {
    if (otpSent && otpTimer > 0) {
      const timer = setTimeout(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
    if (otpTimer === 0) setShowResend(true);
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

          const city = data.address.city || data.address.town || "";

          setForm((prev) => ({
            ...prev,
            village: `${area}${city ? ", " + city : ""}`,
          }));
        } catch {
          alert("Unable to fetch location");
        }
      },
      () => alert("Location permission denied")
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

  const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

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
    setShowResend(false);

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
    if (otp === generatedOtp) {
      setOtpVerified(true);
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
      const res = await fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      const data = await res.json();

      if (res.ok) {
        alert("Account created successfully");
        window.location.href = "/login";
      } else {
        alert(data.message);
      }
    } catch {
      alert("Server error");
    }
  };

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
              borderColor:
                form.email && !isValidEmail(form.email) ? "red" : "",
            }}
          />

          <div className="location-box">
            <input
              placeholder="Village / Area"
              value={form.village}
              onChange={(e) =>
                setForm({ ...form, village: e.target.value })
              }
            />
            <button type="button" className="loc-btn" onClick={getLocation}>
              Use My Location
            </button>
          </div>

          <select
            className="role-select"
            value={form.role}
            onChange={(e) =>
              setForm({ ...form, role: e.target.value })
            }
          >
            <option value="">Select Role</option>
            <option value="Farmer">Farmer</option>
            <option value="Vet">Vet</option>
          </select>

          {!otpVerified && (
            <button className="signin-btn" onClick={sendOtp}>
              Verify With OTP
            </button>
          )}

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
                <button className="signin-btn" onClick={sendOtp}>
                  Resend OTP
                </button>
              )}

              <button className="signin-btn" onClick={verifyOtp}>
                Verify OTP
              </button>
            </>
          )}

          {otpVerified && (
            <>
<div style={{ position: "relative" }}>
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
    onClick={() => setShowPassword(!showPassword)}
    style={{
      position: "absolute",
      right: "10px",
      top: "50%",
      transform: "translateY(-50%)",
      cursor: "pointer",
      fontSize: "14px",
    }}
  >
    {showPassword ? "🙈" : "👁"}
  </span>
</div>


              {/* ✅ Password rules shown ONLY when user starts typing */}
              {passwordTouched && !confirmTouched && (
                <div
                  style={{
                    fontSize: "12px",
                    color: "#777",
                    fontStyle: "italic",
                    textAlign: "justify",
                    lineHeight: "1.6",
                    marginBottom: "10px",
                  }}
                >
                  • Minimum 8 characters<br />
                  • At least one uppercase letter<br />
                  • At least one lowercase letter<br />
                  • At least one number<br />
                  • At least one special character
                </div>
              )}

<div style={{ position: "relative" }}>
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
    onClick={() =>
      setShowConfirmPassword(!showConfirmPassword)
    }
    style={{
      position: "absolute",
      right: "10px",
      top: "50%",
      transform: "translateY(-50%)",
      cursor: "pointer",
      fontSize: "14px",
    }}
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

          <button className="google-btn" onClick={googleSignup}>
            <img src={google} alt="google" /> Continue with Google
          </button>
{!otpVerified && (
  <p
    style={{
      marginTop: "15px",
      textAlign: "center",
      fontSize: "14px",
    }}
  >
    Already have an account?{" "}
    <span
      onClick={() => navigate("/login")}
      style={{
        color: "#2f80ed",
        cursor: "pointer",
        fontWeight: "600",
      }}
    >
      Login
    </span>
  </p>
)}


          {otpVerified && (
            <button className="signup-btn" onClick={handleSignup}>
              Sign-Up
            </button>
          )}

          {otpVerified && (
  <p
    style={{
      marginTop: "10px",
      textAlign: "center",
      fontSize: "14px",
    }}
  >
    Already have an account?{" "}
    <span
      onClick={() => navigate("/login")}
      style={{
        color: "#2f80ed",
        cursor: "pointer",
        fontWeight: "600",
      }}
    >
      Login
    </span>
  </p>
)}

        </div>
      </div>
    </div>
  );
}
