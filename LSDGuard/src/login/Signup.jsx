import React, { useState, useEffect } from "react";
import "./login.css";
import signupImg from "../images/signup.png";
import google from "../images/google.png";
import { signInWithPopup, signInWithRedirect, getRedirectResult } from "firebase/auth";
import { auth, provider } from "../firebase";
import emailjs from "emailjs-com";

export default function Signup() {

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    email: "",
    village: "",
    role: "Farmer"
  });

  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [otpTimer, setOtpTimer] = useState(60);
  const [showResend, setShowResend] = useState(false);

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
          name: result.user.displayName || "",
          email: result.user.email || ""
        }));
      }
    });
  }, []);

  useEffect(() => {
    if (otpSent && otpTimer > 0) {
      const timer = setTimeout(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
    if (otpTimer === 0) {
      setShowResend(true);
    }
  }, [otpSent, otpTimer]);

  const googleSignup = async () => {
    if (window.innerWidth < 768) {
      await signInWithRedirect(auth, provider);
    } else {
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
      } catch {
        alert("Unable to fetch location");
      }
    }, () => {
      alert("Location permission denied");
    });
  };

  const handleNameChange = (e) => {
    const value = e.target.value.replace(/[^A-Za-z\s]/g, "");
    setForm({ ...form, name: value });
  };

  const handleMobileChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setForm({ ...form, mobile: value });
  };

  const handleEmailChange = (e) => {
    setForm({ ...form, email: e.target.value });
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const sendOtp = () => {
    if (!form.email || !isValidEmail(form.email)) {
      alert("Please enter a valid email ID");
      return;
    }

    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    setOtpSent(true);
    setOtpTimer(60);
    setShowResend(false);

    const templateParams = {
      to_email: form.email,
      to_name: form.name || "User",
      otp: newOtp,
    };

    emailjs.send(
      "service_mj99z0u",
      "template_zui8h1l",
      templateParams,
      "DQtGufAKcu7qTOoOA"
    ).then(() => {
      alert("OTP has been sent to your email");
    }).catch(() => {
      alert("Failed to send OTP");
    });
  };

  const verifyOtp = () => {
    if (otp === generatedOtp) {
      alert("OTP verified successfully");
      setOtpVerified(true);
    } else {
      alert("Invalid OTP");
    }
  };

  return (
    <div className="login-screen">
      <div className="login-container">

        <img src={signupImg} className="top-img" />
        <h1>Create Account</h1>

        <div className="card">

          <input placeholder="Full Name" value={form.name} onChange={handleNameChange} />
          <input placeholder="Mobile Number" value={form.mobile} onChange={handleMobileChange} maxLength={10} />
          <input placeholder="Email" value={form.email} onChange={handleEmailChange}
            style={{ borderColor: form.email && !isValidEmail(form.email) ? "red" : "" }} />

          <div className="location-box">
            <input placeholder="Village / Area" value={form.village}
              onChange={e => setForm({ ...form, village: e.target.value })} />
            <button type="button" className="loc-btn" onClick={getLocation}>Use My Location</button>
          </div>

          <select className="role-select" value={form.role}
            onChange={e => setForm({ ...form, role: e.target.value })}>
            <option value="">Select Role</option>
            <option value="Farmer">Farmer</option>
            <option value="Vet">Vet</option>
          </select>

          <button className="signin-btn" onClick={sendOtp}>Verify With OTP</button>

          {otpSent && (
            <>
              <input placeholder="Enter OTP" value={otp} onChange={e => setOtp(e.target.value)} />
              <p style={{ color: "gray", fontSize: "13px" }}>Time remaining: {otpTimer}s</p>

              {showResend && (
                <button className="signin-btn" onClick={sendOtp}>Resend OTP</button>
              )}

              <button className="signin-btn" onClick={verifyOtp}>Verify OTP</button>
            </>
          )}

          {otpVerified && (
            <>
              <input
                type="password"
                placeholder="Create Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />

              {password && !confirmPassword && (
                <div style={{ color: "#999", fontSize: "13px", lineHeight: "1.4" }}>
                  <div>• Password must be 8 characters long</div>
                  <div>• First letter must be a capital letter</div>
                  <div>• Must contain at least one lowercase letter</div>
                  <div>• Must contain at least one number</div>
                  <div>• Must contain at least one special character</div>
                </div>
              )}

              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
              />

              {confirmPassword && password !== confirmPassword && (
                <p style={{ color: "red", fontSize: "13px" }}>
                  Passwords do not match. Please re-enter.
                </p>
              )}
            </>
          )}

          <button className="google-btn" onClick={googleSignup}>
            <img src={google} /> Continue with Google
          </button>

          <div className="divider"><span></span><p>Have an account?</p><span></span></div>

          <button className="signup-btn" onClick={() => window.location.href = "/login"}>
            Login
          </button>

        </div>
      </div>
    </div>
  );
}
