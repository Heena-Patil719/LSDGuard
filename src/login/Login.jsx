import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";
import loginImg from "../images/login.png";
import google from "../images/google.png";
import { signInWithPopup, signInWithRedirect, getRedirectResult } from "firebase/auth";
import { auth, provider } from "../firebase";
import { useLanguage } from "../context/useLanguage";

const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
  "http://localhost:5000";

export default function Login() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false); // ✅ NEW

  /* ================= GOOGLE REDIRECT ================= */
  useEffect(() => {
    getRedirectResult(auth).then((result) => {
      if (result?.user) {
        localStorage.setItem(
          "user",
          JSON.stringify({
            name: result.user.displayName,
            email: result.user.email,
          })
        );

        navigate("/home");
      }
    });
  }, [navigate]);

  /* ================= LOGIN FUNCTION ================= */
  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    setLoading(true); // ✅ start loading

    try {
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: cleanEmail,
          password,
        }),
      });

      const data = await response.json();

      console.log("Response 👉", data); // DEBUG

      if (response.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));

        // if token exists (future-ready)
        if (data.token) {
          localStorage.setItem("token", data.token);
        }

        navigate("/home");
      } else {
        alert(data.message || "Login failed");
      }

    } catch (error) {
      console.error("Login Error 👉", error);
      alert("Server error. Please try again.");
    } finally {
      setLoading(false); // ✅ stop loading
    }
  };

  /* ================= GOOGLE LOGIN ================= */
  const googleLogin = async () => {
    try {
      if (window.innerWidth < 768) {
        await signInWithRedirect(auth, provider);
      } else {
        const result = await signInWithPopup(auth, provider);

        localStorage.setItem(
          "user",
          JSON.stringify({
            name: result.user.displayName,
            email: result.user.email,
          })
        );

        navigate("/home");
      }
    } catch (error) {
      console.error("Google Login Error 👉", error);
      alert("Google login failed");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-brand-mark">L</div>
        <div>
          <div className="auth-brand-title">LSDGuard</div>
          <div className="auth-brand-sub">{t("auth.brandSub")}</div>
        </div>
      </div>

      <div className="auth-shell">
        <div className="auth-visual">
          <img src={loginImg} className="auth-hero-image" alt="login" />
          <div className="auth-visual-card">
            <h2>{t("auth.loginVisualTitle")}</h2>
            <p>{t("auth.loginVisualText")}</p>
          </div>

          <div className="auth-points">
            <span>{t("auth.loginPoint1")}</span>
            <span>{t("auth.loginPoint2")}</span>
            <span>{t("auth.loginPoint3")}</span>
          </div>
        </div>

        <div className="auth-panel">
          <div className="auth-panel-head">
            <p className="auth-kicker">{t("auth.welcomeBack")}</p>
            <h1 className="auth-title">{t("auth.signInTitle")}</h1>
            <p className="auth-subtitle">{t("auth.signInSubtitle")}</p>
          </div>

          <div className="card auth-form-card">
            <div className="field-label">{t("auth.emailAddress")}</div>
            <input
              placeholder={t("auth.emailPlaceholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="field-label">{t("auth.password")}</div>
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                placeholder={t("auth.passwordPlaceholder")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <span
                className="toggle-eye"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? t("auth.hide") : t("auth.show")}
              </span>
            </div>

            {/* ✅ BUTTON WITH LOADING */}
            <button className="signin-btn" onClick={handleLogin} disabled={loading}>
              {loading ? "Signing in..." : t("common.signIn")}
            </button>

            <div className="auth-divider">
              <span />
              <p>{t("auth.continueWith")}</p>
              <span />
            </div>

            <button className="google-btn" onClick={googleLogin}>
              <img src={google} alt="google" />
              {t("auth.continueWithGoogle")}
            </button>

            <p className="auth-switch">
              {t("auth.noAccount")}{" "}
              <span className="auth-link" onClick={() => navigate("/signup")}>
                {t("auth.createAccountLink")}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
