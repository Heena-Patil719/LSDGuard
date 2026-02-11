import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";
import loginImg from "../images/login.png";
import google from "../images/google.png";
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult
} from "firebase/auth";
import { auth, provider } from "../firebase";

export default function Login() {

  const navigate = useNavigate();

  // Handle redirect result (mobile)
  useEffect(() => {
    getRedirectResult(auth).then((result) => {
      if (result?.user) {
        console.log(result.user);
        alert("Google Login Successful!");
      }
    });
  }, []);

  const googleLogin = async () => {
    if (window.innerWidth < 768) {
      // Mobile → redirect
      await signInWithRedirect(auth, provider);
    } else {
      // Desktop → popup
      const result = await signInWithPopup(auth, provider);
      console.log(result.user);
      alert("Google Login Successful!");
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

          <label>Email Address</label>
          <input placeholder="farmer@example.com" />

          <label>Password</label>
          <input placeholder="Enter your password" type="password" />

          <button className="signin-btn">Sign In</button>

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
