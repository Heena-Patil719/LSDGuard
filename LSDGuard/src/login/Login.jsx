import React from "react";
import "./login.css";
import loginImg from "../images/login.png";
import google from "../images/google.png";   // add google icon

export default function Login() {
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

          {/* GOOGLE BUTTON */}
          <button className="google-btn">
            <img src={google} />
            Continue with Google
          </button>

          <div className="divider">
            <span></span>
            <p>Don't have an account?</p>
            <span></span>
          </div>

          <button className="signup-btn">Create New Account</button>

        </div>

      </div>

    </div>
  );
}
