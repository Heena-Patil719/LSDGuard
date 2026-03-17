import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";
import loginImg from "../images/login.png";
import google from "../images/google.png";
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from "firebase/auth";
import { auth, provider } from "../firebase";
import { useState } from "react";


export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);

  // Handle redirect result (mobile)
  useEffect(() => {
  getRedirectResult(auth).then((result) => {
    if (result?.user) {

      localStorage.setItem("user", JSON.stringify({
        name: result.user.displayName,
        email: result.user.email
      }));

      navigate("/home");
    }
  });
}, [navigate]);


  const handleLogin = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Save token
        localStorage.setItem("token", data.token);

        // Save user info
        localStorage.setItem("user", JSON.stringify(data.user));

        navigate("/home");
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert("Server error");
    }
  };

  const googleLogin = async () => {
    if (window.innerWidth < 768) {
      await signInWithRedirect(auth, provider);
    } else {
const result = await signInWithPopup(auth, provider);

localStorage.setItem("user", JSON.stringify({
  name: result.user.displayName,
  email: result.user.email
}));

navigate("/home");

    }
  };

  return (
    <div className="login-screen">
      <div className="login-container">
        <div className="icon-circle">
          <img src={loginImg} />
        </div>

        <h1>Welcome Back</h1>
        <p className="subtitle">Sign in to continue monitoring your herd</p>

        <div className="card">
          <input
            placeholder="farmer@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

<div className="password-field">
  <input
    type={showPassword ? "text" : "password"}
    placeholder="Enter your password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
  />

  <span
    className="toggle-eye"
    onClick={() => setShowPassword(!showPassword)}
  >
    {showPassword ? "🙈" : "👁"}
  </span>
</div>

          <button className="signin-btn" onClick={handleLogin}>
            Sign In
          </button>

          <button className="google-btn" onClick={googleLogin}>
            <img src={google} />
            Continue with Google
          </button>

          <p
            style={{
              marginTop: "15px",
              textAlign: "center",
              fontSize: "14px",
            }}
          >
            Don’t have an account?{" "}
            <span
              onClick={() => navigate("/signup")}
              style={{
                color: "#2f80ed",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              Sign Up
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
