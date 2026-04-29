import "./App.css";
import cow from "./images/cow.png";

import {
  HashRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useEffect, useState } from "react";
import { Activity, BellRing, Camera, MapPinned, ShieldCheck, Stethoscope } from "lucide-react";

import Login from "./login/Login";
import Signup from "./login/Signup";
import ForgotPassword from "./login/ForgotPassword";
import Home from "./pages/Home";
import AddCow from "./pages/AddCow";
import ViewAllCows from "./pages/ViewAllCows";
import UploadScan from "./pages/UploadScan";
import ScanResult from "./pages/ScanResult";   // ← ADDED
import CowsPage from "./pages/CowsPage";
import CowDetails from "./pages/CowDetails";
import CowReports from "./pages/CowReports";
import ReportViewer from "./pages/ReportViewer";
import DiseaseInfo from "./pages/DiseaseInfo";
import EditProfile from "./pages/EditProfile";
import VaccinationTracker from "./pages/VaccinationTracker";
import ScannerHelp from "./pages/ScannerHelp";
import ContactSupport from "./pages/ContactSupport";
import AboutLSDGuard from "./pages/AboutLSDGuard";
import PrivacyData from "./pages/PrivacyData";
import PastHistory from "./pages/PastHistory";
import { LanguageProvider } from "./context/LanguageProvider";
import { useLanguage } from "./context/useLanguage";
import OutbreakPage from "./pages/OutbreakPage";

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.documentElement.scrollTo?.({ top: 0, left: 0, behavior: "auto" });
    document.body.scrollTo?.({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  return null;
}

function Landing() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="landing-v2">
      <div className="landing-v2-topbar">
        <div className="landing-v2-brand">
          <div className="landing-v2-mark">L</div>
          <div>
            <div className="landing-v2-title">LSDGuard</div>
            <div className="landing-v2-sub">{t("landing.subtitle")}</div>
          </div>
        </div>
      </div>

      <section className="landing-v2-hero">
        <div className="landing-v2-badge">{t("landing.badge")}</div>
        <h1 className="landing-v2-heading">
          {t("landing.heading1")}
          <span> {t("landing.heading2")}</span>
        </h1>
        <p className="landing-v2-text">{t("landing.text")}</p>

        <div className="landing-v2-visual">
          <div className="landing-v2-visual-card">
            <div className="landing-v2-visual-top">
              <span>{t("landing.liveScan")}</span>
              <span>{t("landing.match")}</span>
            </div>
            <div className="landing-v2-cow-wrap">
              <div className="landing-v2-moo landing-v2-moo-main">Moo</div>
              <div className="landing-v2-moo landing-v2-moo-echo">Moo Moo</div>
              <img src={cow} alt="LSDGuard scan" className="landing-v2-cow" />
              <div className="landing-v2-scan-line" />
            </div>
            <div className="landing-v2-status-row">
              <div className="landing-v2-status-label">{t("landing.analyzing")}</div>
              <div className="landing-v2-status-track">
                <div className="landing-v2-status-fill" />
              </div>
            </div>
          </div>
        </div>

        <div className="landing-v2-hero-buttons">
          <button className="landing-v2-cta large" onClick={() => navigate("/signup")}>
            {t("common.getStarted")}
          </button>
          <button className="landing-v2-secondary" onClick={() => navigate("/login")}>
            {t("common.signIn")}
          </button>
        </div>
      </section>

      <section className="landing-v2-section">
        <div className="landing-v2-section-head">
          <p>{t("landing.offerTitle")}</p>
          <h2>{t("landing.offerHeading")}</h2>
        </div>

        <div className="landing-v2-grid">
          <div className="landing-v2-card feature">
            <div className="landing-v2-icon"><ShieldCheck size={20} /></div>
            <h3>{t("landing.feature1Title")}</h3>
            <p>{t("landing.feature1Text")}</p>
          </div>
          <div className="landing-v2-card feature">
            <div className="landing-v2-icon"><Activity size={20} /></div>
            <h3>{t("landing.feature2Title")}</h3>
            <p>{t("landing.feature2Text")}</p>
          </div>
          <div className="landing-v2-card feature">
            <div className="landing-v2-icon"><BellRing size={20} /></div>
            <h3>{t("landing.feature3Title")}</h3>
            <p>{t("landing.feature3Text")}</p>
          </div>
        </div>
      </section>

      <section className="landing-v2-section accent">
        <div className="landing-v2-section-head">
          <p>{t("landing.howTitle")}</p>
          <h2>{t("landing.howHeading")}</h2>
        </div>

        <div className="landing-v2-steps">
          <div className="landing-v2-step">
            <div className="landing-v2-step-num">1</div>
            <div className="landing-v2-icon soft"><Camera size={20} /></div>
            <h3>{t("landing.step1Title")}</h3>
            <p>{t("landing.step1Text")}</p>
          </div>
          <div className="landing-v2-step">
            <div className="landing-v2-step-num">2</div>
            <div className="landing-v2-icon soft"><MapPinned size={20} /></div>
            <h3>{t("landing.step2Title")}</h3>
            <p>{t("landing.step2Text")}</p>
          </div>
          <div className="landing-v2-step">
            <div className="landing-v2-step-num">3</div>
            <div className="landing-v2-icon soft"><Stethoscope size={20} /></div>
            <h3>{t("landing.step3Title")}</h3>
            <p>{t("landing.step3Text")}</p>
          </div>
        </div>
      </section>

      <section className="landing-v2-section">
        <div className="landing-v2-section-head">
          <p>{t("landing.whyTitle")}</p>
          <h2>{t("landing.whyHeading")}</h2>
        </div>

        <div className="landing-v2-list">
          <div className="landing-v2-list-item">
            <strong>{t("landing.list1Title")}</strong>
            <span>{t("landing.list1Text")}</span>
          </div>
          <div className="landing-v2-list-item">
            <strong>{t("landing.list2Title")}</strong>
            <span>{t("landing.list2Text")}</span>
          </div>
          <div className="landing-v2-list-item">
            <strong>{t("landing.list3Title")}</strong>
            <span>{t("landing.list3Text")}</span>
          </div>
        </div>
      </section>

      <section className="landing-v2-footer-card">
        <div>
          <p className="landing-v2-footer-label">{t("landing.readyLabel")}</p>
          <h3>{t("landing.readyHeading")}</h3>
        </div>
        <div className="landing-v2-hero-buttons">
          <button className="landing-v2-cta large" onClick={() => navigate("/signup")}>
            {t("common.getStarted")}
          </button>
          <button className="landing-v2-secondary" onClick={() => navigate("/login")}>
            {t("common.signIn")}
          </button>
        </div>
      </section>
    </div>
  );
}

function AppRoutes({ setTheme }) {
  const location = useLocation();
  const isPublicRoute = ["/", "/login", "/signup", "/forgot-password"].includes(location.pathname);

  const routeContent = (
    <Routes location={location} key={location.pathname}>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/home" element={<Home setTheme={setTheme} />} />
      <Route path="/view-cows" element={<ViewAllCows />} />
      <Route path="/add-cow" element={<AddCow />} />
      <Route path="/scan/:cowId" element={<UploadScan />} />
      <Route path="/scan-result/:cowId" element={<ScanResult />} />  {/* ← ADDED */}
      <Route path="/cows" element={<CowsPage />} />
      <Route path="/cow/:id" element={<CowDetails />} />
      <Route path="/cow/:id/reports" element={<CowReports />} />
      <Route path="/report-viewer" element={<ReportViewer />} />
      <Route path="/disease-info" element={<DiseaseInfo />} />
      <Route path="/edit-profile" element={<EditProfile />} />
      <Route path="/vaccination" element={<VaccinationTracker />} />
      <Route path="/help/scanner" element={<ScannerHelp />} />
      <Route path="/help/contact" element={<ContactSupport />} />
      <Route path="/help/about" element={<AboutLSDGuard />} />
      <Route path="/privacy-data" element={<PrivacyData />} />
      <Route path="/past-history" element={<PastHistory />} />
      <Route path="/outbreak-map" element={<OutbreakPage />} />
    </Routes>
  );

  if (isPublicRoute) {
    return (
      <div className="app-shell public-shell">
        <div className="app-theme public-mobile-theme">{routeContent}</div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="app-theme content-fit-theme">{routeContent}</div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <LanguageProvider>
      <Router>
        <ScrollToTop />
        <AppRoutes setTheme={setTheme} />
      </Router>
    </LanguageProvider>
  );
}
