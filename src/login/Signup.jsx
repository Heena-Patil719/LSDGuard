import React, { useState, useEffect } from "react";
import "./login.css";
import signupImg from "../images/signup.png";
import google from "../images/google.png";
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
} from "firebase/auth";
import { auth, provider } from "../firebase";
import emailjs from "@emailjs/browser";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { apiBase } from "../utils/api";

export default function Signup() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    farmers: "",
    scans: "",
    states: "",
    accuracy: "",
  });
  const [statsLoading, setStatsLoading] = useState(true);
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
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  const resolveGoogleProfile = async (result, credential) => {
    const providerData = Array.isArray(result.user?.providerData)
      ? result.user.providerData[0] || {}
      : {};

    const baseProfile = {
      name: result.user.displayName || providerData.displayName || "",
      email: result.user.email || providerData.email || "",
      photoURL: result.user.photoURL || providerData.photoURL || "",
    };

    if (baseProfile.name) {
      return baseProfile;
    }

    if (!credential?.accessToken) {
      return baseProfile;
    }

    try {
      const response = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: {
          Authorization: `Bearer ${credential.accessToken}`,
        },
      });

      const data = await response.json();

      return {
        name: data.name || baseProfile.name,
        email: data.email || baseProfile.email,
        photoURL: data.picture || baseProfile.photoURL,
      };
    } catch (error) {
      console.error("Google userinfo fetch failed:", error);
      return baseProfile;
    }
  };

  const completeGoogleAuth = async (result) => {
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const googleIdToken = credential?.idToken;
    const firebaseIdToken = await result.user.getIdToken();
    const profile = await resolveGoogleProfile(result, credential);

    if (!googleIdToken && !firebaseIdToken) {
      throw new Error("Missing Google sign-in token");
    }

    const response = await fetch(`${apiBase}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idToken: googleIdToken || firebaseIdToken,
        googleIdToken,
        firebaseIdToken,
        profile,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Google signup failed");
    }

    localStorage.setItem("user", JSON.stringify(data.user));
    if (data.token) localStorage.setItem("token", data.token);
    navigate("/home");
  };

  const isValidPassword = (currentPassword) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(currentPassword);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      console.log("GPS:", pos.coords.latitude, pos.coords.longitude);
    });
  }, []);

  useEffect(() => {
    const formatCount = (value) => {
      const count = Number(value || 0);
      if (!Number.isFinite(count)) return "0";
      if (count >= 100000) {
        return `${(count / 100000).toFixed(1).replace(/\.0$/, "")}L+`;
      }
      if (count >= 1000) {
        return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}K+`;
      }
      return String(count);
    };

    const loadPublicStats = async () => {
      try {
        setStatsLoading(true);
        const response = await fetch(`${apiBase}/user/public-stats`);
        if (!response.ok) {
          throw new Error("Failed to load public stats");
        }

        const data = await response.json();
        setStats({
          farmers: formatCount(data.farmers),
          scans: formatCount(data.scans),
          states: String(Number(data.states || 0)),
          accuracy: `${Number(data.accuracy || 95)}%`,
        });
      } catch (error) {
        console.error("Signup public stats error:", error);
      } finally {
        setStatsLoading(false);
      }
    };

    loadPublicStats();
  }, []);

  /* ================= GOOGLE REDIRECT ================= */
  useEffect(() => {
    getRedirectResult(auth)
      .then(async (result) => {
        if (result?.user) {
          await completeGoogleAuth(result);
        }
      })
      .catch((error) => {
        console.error("Google Redirect Error:", error);
        alert(error.message || "Google signup failed");
      });
  }, [navigate]);

  /* ================= OTP TIMER ================= */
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

  /* ================= GOOGLE SIGNUP ================= */
  const googleSignup = async () => {
    try {
      if (window.innerWidth < 768) {
        await signInWithRedirect(auth, provider);
      } else {
        const result = await signInWithPopup(auth, provider);
        await completeGoogleAuth(result);
      }
    } catch (error) {
      console.error("Google Signup Error:", error);
      alert(error.message || "Google signup failed");
    }
  };

  const getLocation = () => {
    if (!navigator.geolocation) {
      alert(t("auth.locationNotSupported"));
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
            village: `${area}${city ? `, ${city}` : ""}`,
          }));
        } catch {
          alert(t("auth.unableToFetchLocation"));
        }
      },
      () => alert(t("auth.locationPermissionDenied")),
    );
  };

  const handleNameChange = (e) => {
    setForm({ ...form, name: e.target.value.replace(/[^A-Za-z\s]/g, "") });
  };

  const handleMobileChange = (e) => {
    setForm({ ...form, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) });
  };

  const handleEmailChange = (e) => {
    setForm({ ...form, email: e.target.value });
  };

  const isValidEmail = (currentEmail) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(currentEmail);

  const sendOtp = () => {
    if (!form.name || !form.mobile || !form.village || !form.email || !isValidEmail(form.email)) {
      alert(t("auth.fillRequiredCorrectly"));
      return;
    }

    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();

    setGeneratedOtp(newOtp);
    setOtpSent(true);
    setOtpTimer(60);
    setShowResend(false);
    setOtp("");

    emailjs.send(
      "service_mj99z0u",
      "template_zui8h1l",
      { to_email: form.email, to_name: form.name || "User", otp: newOtp },
      "DQtGufAKcu7qTOoOA",
    );
  };

  const verifyOtp = () => {
    if (otp.trim() === generatedOtp) {
      setOtpVerified(true);
      setOtpSent(false);
      alert(t("auth.otpVerified"));
    } else {
      alert(t("auth.invalidOtp"));
    }
  };

  const handleSignup = async () => {
    if (!otpVerified) {
      alert(t("auth.verifyOtpFirst"));
      return;
    }

    if (!password || !confirmPassword) {
      alert(t("auth.enterPassword"));
      return;
    }

    if (!isValidPassword(password)) {
      alert(t("auth.passwordRuleAlert"));
      return;
    }

    if (password !== confirmPassword) {
      alert(t("auth.passwordsDoNotMatch"));
      return;
    }

    const userData = {
      name: form.name,
      mobile: form.mobile,
      email: form.email,
      location: form.village,
      role: form.role,
      password,
    };

    try {
      const res = await fetch(`${apiBase}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      const data = await res.json();

      if (res.ok) {
        alert(t("auth.accountCreated"));
        localStorage.setItem("user", JSON.stringify(userData));
        navigate("/login");
      } else {
        alert(data.message);
      }
    } catch {
      alert(t("auth.serverError"));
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

      <div className="auth-shell signup-shell">
        <div className="auth-visual signup-visual">
          <img src={signupImg} className="auth-hero-image" alt="signup" />
          <div className="auth-visual-card">
            <h2>{t("auth.signupVisualTitle")}</h2>
            <p>{t("auth.signupVisualText")}</p>
          </div>

          <div className="auth-metric-grid">
            <div>
              <strong className={statsLoading ? "auth-metric-value loading" : "auth-metric-value"}>
                {statsLoading ? <span className="auth-metric-skeleton" aria-hidden="true" /> : stats.farmers}
              </strong>
              <span>{t("auth.farmers")}</span>
            </div>
            <div>
              <strong className={statsLoading ? "auth-metric-value loading" : "auth-metric-value"}>
                {statsLoading ? <span className="auth-metric-skeleton" aria-hidden="true" /> : stats.scans}
              </strong>
              <span>{t("auth.scans")}</span>
            </div>
            <div>
              <strong className={statsLoading ? "auth-metric-value loading" : "auth-metric-value"}>
                {statsLoading ? <span className="auth-metric-skeleton" aria-hidden="true" /> : stats.states}
              </strong>
              <span>{t("auth.states")}</span>
            </div>
            <div>
              <strong className={statsLoading ? "auth-metric-value loading" : "auth-metric-value"}>
                {statsLoading ? <span className="auth-metric-skeleton" aria-hidden="true" /> : stats.accuracy}
              </strong>
              <span>{t("auth.accuracy")}</span>
            </div>
          </div>
        </div>

        <div className="auth-panel">
          <div className="auth-panel-head">
            <p className="auth-kicker">{t("common.getStarted")}</p>
            <h1 className="auth-title">{t("auth.createAccount")}</h1>
            <p className="auth-subtitle">{t("auth.signupSubtitle")}</p>
          </div>

          <form
            className="card auth-form-card"
            onSubmit={(e) => {
              e.preventDefault();
              if (otpVerified) {
                handleSignup();
              }
            }}
          >
            <div className="field-label">{t("auth.fullName")}</div>
            <input
              autoComplete="name"
              placeholder={t("auth.fullName")}
              value={form.name}
              onChange={handleNameChange}
            />

            <div className="field-label">{t("auth.mobileNumber")}</div>
            <input
              type="tel"
              autoComplete="tel"
              placeholder={t("auth.mobileNumber")}
              value={form.mobile}
              onChange={handleMobileChange}
              maxLength={10}
            />

            <div className="field-label">{t("auth.emailAddress")}</div>
            <input
              type="email"
              autoComplete="username"
              placeholder={t("auth.email")}
              value={form.email}
              onChange={handleEmailChange}
              style={{ borderColor: form.email && !isValidEmail(form.email) ? "red" : "" }}
            />

            <div className="field-label">{t("auth.villageArea")}</div>
            <div className="location-box">
              <input
                placeholder={t("auth.villageArea")}
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
              />
              <button type="button" className="loc-btn" onClick={getLocation}>
                {t("auth.useMyLocation")}
              </button>
            </div>

            <div className="field-label">{t("common.role")}</div>
            <select
              className="role-select"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="">{t("auth.selectRole")}</option>
              <option value="Farmer">{t("auth.farmer")}</option>
              <option value="Vet">{t("auth.vet")}</option>
            </select>

            {!otpSent && !otpVerified && (
              <button type="button" className="signin-btn" onClick={sendOtp}>
                {t("auth.verifyWithOtp")}
              </button>
            )}

            {otpSent && !otpVerified && (
              <>
                <div className="field-label">{t("auth.enterOtp")}</div>
                <input placeholder={t("auth.otpPlaceholder")} value={otp} onChange={(e) => setOtp(e.target.value)} />

                <p className="auth-helper-text">{t("auth.timeRemaining")}: {otpTimer}s</p>

                {showResend && (
                  <button type="button" className="signin-btn" onClick={sendOtp}>
                    {t("auth.resendOtp")}
                  </button>
                )}

                <button type="button" className="signin-btn" onClick={verifyOtp}>
                  {t("auth.verifyOtp")}
                </button>
              </>
            )}

            {otpVerified && (
              <>
                <div className="field-label">{t("auth.createPassword")}</div>
                <div className="password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder={t("auth.createPasswordPlaceholder")}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordTouched(true);
                    }}
                  />
                  <span className="toggle-eye" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? t("auth.hide") : t("auth.show")}
                  </span>
                </div>

                {passwordTouched && !isValidPassword(password) && (
                  <div className="auth-error-box">
                    • {t("auth.passwordRule1")}<br />
                    • {t("auth.passwordRule2")}<br />
                    • {t("auth.passwordRule3")}<br />
                    • {t("auth.passwordRule4")}<br />
                    • {t("auth.passwordRule5")}
                  </div>
                )}

                <div className="field-label">{t("auth.confirmPassword")}</div>
                <div className="password-field">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder={t("auth.confirmPasswordPlaceholder")}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setConfirmTouched(true);
                    }}
                  />
                  <span className="toggle-eye" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                    {showConfirmPassword ? t("auth.hide") : t("auth.show")}
                  </span>
                </div>

                {confirmTouched && password !== confirmPassword && (
                  <p className="auth-inline-error">{t("auth.passwordMismatchInline")}</p>
                )}
              </>
            )}

            <button type="button" className="google-btn" onClick={googleSignup}>
              <img src={google} alt="google" /> {t("auth.continueWithGoogle")}
            </button>

            {otpVerified && (
              <button type="submit" className="signup-btn">
                {t("auth.createAccount")}
              </button>
            )}

            <p className="auth-switch">
              {t("auth.alreadyHaveAccount")}{" "}
              <span className="auth-link" onClick={() => navigate("/login")}>
                {t("auth.signInLink")}
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
